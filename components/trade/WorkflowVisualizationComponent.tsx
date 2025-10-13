// components/trade/WorkflowVisualizationComponent.tsx

import React, { useCallback, useState, useMemo } from 'react';
import ReactFlow, {
  ReactFlowProvider,
  addEdge,
  Background,
  Controls,
  ControlButton,
  Connection,
  Edge,
  Node,
  NodeProps,
  ReactFlowInstance,
  useEdgesState,
  useNodesState,
  Panel,
  Position,
  MarkerType,
  NodeTypes,
  ReactFlowJsonObject
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Play,
  Pause,
  RotateCcw,
  Package,
  Calendar,
  MapPin,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  ChevronRight,
  ChevronDown,
  ExternalLink
} from 'lucide-react';
import { OrderStatus, WorkflowStepType } from '@/types/trade';

interface WorkflowStepNodeData {
  label: string;
  description: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  type: WorkflowStepType;
  responsibleUser: string;
  estimatedDuration: number;
  completedAt?: string;
  startedAt?: string;
  onNodeClick?: (nodeId: string) => void;
}

// Define node types
const StepNode = ({ data, id }: NodeProps<WorkflowStepNodeData>) => {
  const getStatusColor = () => {
    switch (data.status) {
      case 'COMPLETED': return 'bg-green-500';
      case 'IN_PROGRESS': return 'bg-blue-500';
      case 'FAILED': return 'bg-red-500';
      default: return 'bg-gray-300';
    }
  };

  const getBorderColor = () => {
    switch (data.status) {
      case 'COMPLETED': return 'border-green-200';
      case 'IN_PROGRESS': return 'border-blue-200';
      case 'FAILED': return 'border-red-200';
      default: return 'border-gray-200';
    }
  };

  return (
    <div 
      className={`px-4 py-3 min-w-[200px] rounded-lg border shadow-sm cursor-pointer hover:shadow-md transition-shadow ${
        data.status === 'COMPLETED' ? 'bg-green-50' : 
        data.status === 'IN_PROGRESS' ? 'bg-blue-50' : 
        data.status === 'FAILED' ? 'bg-red-50' : 'bg-white'
      } ${getBorderColor()}`}
      onClick={() => data.onNodeClick && data.onNodeClick(id)}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          <div className={`flex h-6 w-6 items-center justify-center rounded-full ${getStatusColor()} mr-2`}>
            {data.status === 'COMPLETED' ? (
              <CheckCircle className="h-4 w-4 text-white" />
            ) : data.status === 'IN_PROGRESS' ? (
              <Clock className="h-4 w-4 text-white" />
            ) : data.status === 'FAILED' ? (
              <AlertTriangle className="h-4 w-4 text-white" />
            ) : (
              <div className="h-4 w-4 rounded-full bg-gray-100"></div>
            )}
          </div>
          <div>
            <h3 className="font-medium">{data.label}</h3>
          </div>
        </div>
      </div>
      
      <div className="mt-2 text-xs text-muted-foreground">
        <p>{data.description}</p>
        
        <div className="mt-1 flex flex-wrap gap-1">
          <Badge variant="secondary" className="text-xs">
            {data.type}
          </Badge>
          {data.responsibleUser && (
            <Badge variant="outline" className="text-xs">
              <User className="h-3 w-3 mr-1" />
              {data.responsibleUser}
            </Badge>
          )}
          {data.estimatedDuration && (
            <Badge variant="outline" className="text-xs">
              <Clock className="h-3 w-3 mr-1" />
              {data.estimatedDuration}h
            </Badge>
          )}
        </div>
        
        {data.completedAt && (
          <div className="text-xs mt-1 flex items-center">
            <Calendar className="h-3 w-3 mr-1" />
            <span>完成: {data.completedAt}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const nodeTypes: NodeTypes = {
  stepNode: StepNode,
};

interface WorkflowVisualizationProps {
  steps: Array<{
    id: string;
    name: string;
    description: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
    type: WorkflowStepType;
    responsibleUser: string;
    estimatedDuration: number;
    completedAt?: string;
    startedAt?: string;
    dependencies: string[];
  }>;
  onStepClick?: (stepId: string) => void;
  className?: string;
}

const WorkflowVisualizationComponent: React.FC<WorkflowVisualizationProps> = ({
  steps,
  onStepClick,
  className = ""
}) => {
  // Calculate node positions in a grid layout
  const [nodes, setNodes] = useState<Node<WorkflowStepNodeData>[]>(() => {
    return steps.map((step, index) => {
      // Simple layout: arrange nodes in multiple rows
      const row = Math.floor(index / 3);
      const col = index % 3;
      
      return {
        id: step.id,
        type: 'stepNode',
        position: { x: col * 300, y: row * 180 },
        data: {
          label: step.name,
          description: step.description,
          status: step.status,
          type: step.type,
          responsibleUser: step.responsibleUser,
          estimatedDuration: step.estimatedDuration,
          completedAt: step.completedAt,
          startedAt: step.startedAt,
          onNodeClick: onStepClick
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
      };
    });
  });

  // Create edges based on dependencies
  const [edges, setEdges] = useState<Edge[]>(() => {
    return steps.flatMap(step => {
      return step.dependencies.map(depId => ({
        id: `${depId}-${step.id}`,
        source: depId,
        target: step.id,
        type: 'smoothstep',
        markerEnd: {
          type: MarkerType.ArrowClosed,
        },
        style: {
          stroke: '#64748b',
          strokeWidth: 1,
        }
      }));
    });
  });

  const onConnect = useCallback(
    (params: Connection) => setEdges(eds => addEdge(params, eds)),
    [setEdges]
  );

  // Center the view
  const fitViewOptions = useMemo(() => ({ 
    padding: 0.5,
    includeHiddenNodes: false
  }), []);

  return (
    <div className={`h-full w-full ${className}`}>
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onConnect={onConnect}
          fitView
          fitViewOptions={fitViewOptions}
          nodeTypes={nodeTypes}
          connectionLineType="step"
          className="bg-secondary/10"
        >
          <Background />
          <Controls />
        </ReactFlow>
      </ReactFlowProvider>
    </div>
  );
};

export default WorkflowVisualizationComponent;