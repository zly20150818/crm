// components/trade/WorkflowTemplateEditor.tsx

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Plus,
  Trash2,
  Settings,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { TradeTerms, WorkflowStepType } from '@/types/trade';

interface WorkflowStepForm {
  id: string;
  name: string;
  description: string;
  stepNumber: number;
  type: WorkflowStepType;
  estimatedDuration: number;
  requiredDocuments: string[];
  dependencies: string[];
  autoTransition: boolean;
}

interface WorkflowTemplateForm {
  name: string;
  description: string;
  tradeTerms: TradeTerms;
  isActive: boolean;
  steps: WorkflowStepForm[];
}

interface WorkflowTemplateEditorProps {
  template?: WorkflowTemplateForm;
  onSave: (template: WorkflowTemplateForm) => void;
  onCancel: () => void;
}

const WorkflowTemplateEditor: React.FC<WorkflowTemplateEditorProps> = ({
  template,
  onSave,
  onCancel
}) => {
  const [formData, setFormData] = useState<WorkflowTemplateForm>(
    template || {
      name: '',
      description: '',
      tradeTerms: 'FOB' as TradeTerms,
      isActive: true,
      steps: [
        {
          id: 'step_1',
          name: '客户询盘',
          description: '接收和处理客户询盘',
          stepNumber: 1,
          type: 'MANUAL',
          estimatedDuration: 2,
          requiredDocuments: [],
          dependencies: [],
          autoTransition: false
        }
      ]
    }
  );

  const [newDocument, setNewDocument] = useState('');
  const [selectedStepIndex, setSelectedStepIndex] = useState<number | null>(null);

  const handleInputChange = (field: keyof WorkflowTemplateForm, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addStep = () => {
    const newStep: WorkflowStepForm = {
      id: `step_${formData.steps.length + 1}`,
      name: `步骤 ${formData.steps.length + 1}`,
      description: '',
      stepNumber: formData.steps.length + 1,
      type: 'MANUAL' as WorkflowStepType,
      estimatedDuration: 24,
      requiredDocuments: [],
      dependencies: [],
      autoTransition: false
    };

    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, newStep]
    }));
  };

  const updateStep = (index: number, field: keyof WorkflowStepForm, value: any) => {
    setFormData(prev => {
      const newSteps = [...prev.steps];
      newSteps[index] = { ...newSteps[index], [field]: value };
      return { ...prev, steps: newSteps };
    });
  };

  const removeStep = (index: number) => {
    setFormData(prev => {
      const newSteps = prev.steps.filter((_, i) => i !== index);
      // Update step numbers
      const updatedSteps = newSteps.map((step, i) => ({
        ...step,
        stepNumber: i + 1
      }));
      return { ...prev, steps: updatedSteps };
    });
  };

  const addDocumentToStep = (index: number) => {
    if (!newDocument.trim()) return;

    setFormData(prev => {
      const newSteps = [...prev.steps];
      newSteps[index] = {
        ...newSteps[index],
        requiredDocuments: [...newSteps[index].requiredDocuments, newDocument]
      };
      return { ...prev, steps: newSteps };
    });

    setNewDocument('');
  };

  const removeDocumentFromStep = (stepIndex: number, docIndex: number) => {
    setFormData(prev => {
      const newSteps = [...prev.steps];
      const updatedDocs = newSteps[stepIndex].requiredDocuments.filter((_, i) => i !== docIndex);
      newSteps[stepIndex] = {
        ...newSteps[stepIndex],
        requiredDocuments: updatedDocs
      };
      return { ...prev, steps: newSteps };
    });
  };

  const saveTemplate = () => {
    onSave(formData);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="mr-2 h-5 w-5" />
            工作流模板信息
          </CardTitle>
          <CardDescription>
            定义标准工作流模板的基本信息
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">模板名称</label>
              <Input
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="输入模板名称"
              />
            </div>
            <div>
              <label className="text-sm font-medium">适用贸易条件</label>
              <Select 
                value={formData.tradeTerms} 
                onValueChange={(value) => handleInputChange('tradeTerms', value as TradeTerms)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FOB">FOB (装运港船上交货)</SelectItem>
                  <SelectItem value="CIF">CIF (成本加保险费、运费)</SelectItem>
                  <SelectItem value="EXW">EXW (工厂交货)</SelectItem>
                  <SelectItem value="DDP">DDP (完税后交货)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <label className="text-sm font-medium">描述</label>
            <Textarea
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="输入模板描述..."
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">状态</label>
            <div className="flex space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  checked={formData.isActive}
                  onChange={() => handleInputChange('isActive', true)}
                  className="h-4 w-4"
                />
                <span>启用</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  checked={!formData.isActive}
                  onChange={() => handleInputChange('isActive', false)}
                  className="h-4 w-4"
                />
                <span>禁用</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <Settings className="mr-2 h-5 w-5" />
              工作流步骤
            </CardTitle>
            <CardDescription>
              定义工作流的各个步骤及其属性
            </CardDescription>
          </div>
          <Button onClick={addStep}>
            <Plus className="mr-2 h-4 w-4" />
            添加步骤
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>步骤</TableHead>
                <TableHead>名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>预计时长</TableHead>
                <TableHead>所需文档</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {formData.steps.map((step, index) => (
                <TableRow key={step.id}>
                  <TableCell className="font-medium">
                    {step.stepNumber}
                  </TableCell>
                  <TableCell>
                    <Input
                      value={step.name}
                      onChange={(e) => updateStep(index, 'name', e.target.value)}
                      placeholder="步骤名称"
                    />
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={step.type} 
                      onValueChange={(value) => updateStep(index, 'type', value as WorkflowStepType)}
                    >
                      <SelectTrigger className="w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MANUAL">手动</SelectItem>
                        <SelectItem value="SYSTEM">系统</SelectItem>
                        <SelectItem value="APPROVAL">审批</SelectItem>
                        <SelectItem value="AUTOMATED">自动</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={step.estimatedDuration}
                      onChange={(e) => updateStep(index, 'estimatedDuration', parseInt(e.target.value) || 0)}
                      placeholder="小时"
                      className="w-20"
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {step.requiredDocuments.map((doc, docIndex) => (
                        <Badge key={docIndex} variant="secondary" className="flex items-center">
                          {doc}
                          <button 
                            onClick={() => removeDocumentFromStep(index, docIndex)}
                            className="ml-1 h-3 w-3 rounded-full bg-background flex items-center justify-center"
                          >
                            ×
                          </button>
                        </Badge>
                      ))}
                      {step.requiredDocuments.length === 0 && (
                        <span className="text-sm text-muted-foreground">无</span>
                      )}
                    </div>
                    <div className="flex mt-2">
                      <Input
                        value={newDocument}
                        onChange={(e) => setNewDocument(e.target.value)}
                        placeholder="添加文档..."
                        className="mr-2"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addDocumentToStep(index);
                          }
                        }}
                      />
                      <Button 
                        type="button" 
                        size="sm" 
                        onClick={() => addDocumentToStep(index)}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeStep(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-2">
        <Button variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button onClick={saveTemplate}>
          保存模板
        </Button>
      </div>
    </div>
  );
};

export default WorkflowTemplateEditor;