"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bot, Send, Sparkles, User, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth-provider";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AIAssistantPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "您好！我是您的外贸业务AI助手，可以帮助您处理订单、报价、文档等相关业务。请告诉我您需要什么帮助？",
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    // 添加用户消息
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // 模拟API调用延迟
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 在实际应用中，这里会调用后端API
      // const response = await fetch('/api/ai-assistant', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ message: inputValue, userId: user?.id })
      // });
      // const data = await response.json();

      // 调用AI服务
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: inputValue,
          userId: user?.id 
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        const aiResponse: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.response,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, aiResponse]);
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "抱歉，AI助手在处理您的请求时遇到了问题。请稍后重试。",
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error("Error getting AI response:", error);
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "抱歉，我在处理您的请求时遇到了问题。请稍后重试。",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // 简单的AI响应生成函数（在实际应用中，这将由后端AI服务处理）
  const generateAIResponse = (input: string): string => {
    const lowerInput = input.toLowerCase();

    // 订单相关查询
    if (lowerInput.includes("订单") || lowerInput.includes("order")) {
      if (lowerInput.includes("查询") || lowerInput.includes("查看") || lowerInput.includes("status")) {
        return "我为您查询了订单信息。您有3个进行中的订单，其中订单FOB2024120001即将到期，请及时跟进。需要我为您提供详细信息吗？";
      } else if (lowerInput.includes("创建") || lowerInput.includes("新建")) {
        return "您可以通过'订单管理'页面创建新订单。需要我引导您完成订单创建流程吗？";
      } else if (lowerInput.includes("跟踪") || lowerInput.includes("tracking")) {
        return "您可以通过输入订单号来跟踪订单进度，例如：'跟踪订单FOB2024120001'。";
      }
    }
    
    // 报价相关查询
    if (lowerInput.includes("报价") || lowerInput.includes("quotation") || lowerInput.includes("price")) {
      if (lowerInput.includes("计算") || lowerInput.includes("cost")) {
        return "我可以帮您计算报价。请提供产品信息、数量、贸易条件和目的地，我将为您生成详细的成本分解。";
      } else if (lowerInput.includes("创建") || lowerInput.includes("新建")) {
        return "您可以通过'报价管理'页面创建新报价。需要我为您提供报价模板吗？";
      }
    }
    
    // 文档相关查询
    if (lowerInput.includes("文档") || lowerInput.includes("document") || lowerInput.includes("文件")) {
      if (lowerInput.includes("生成") || lowerInput.includes("create")) {
        return "我可以帮您生成标准外贸文档，如商业发票、装箱单、提单等。请告诉我您需要哪种文档以及相关订单信息。";
      } else if (lowerInput.includes("查找") || lowerInput.includes("search")) {
        return "您可以通过文档类型、订单号或客户名称来搜索文档。例如：'查找订单FOB2024120001的发票'。";
      }
    }
    
    // 工作流相关查询
    if (lowerInput.includes("流程") || lowerInput.includes("流程") || lowerInput.includes("workflow")) {
      return "我可以帮您查看和管理外贸工作流。您可以通过订单号查询当前流程状态，或请求我协助推进特定步骤。";
    }
    
    // 通用响应
    if (lowerInput.includes("你好") || lowerInput.includes("hello") || lowerInput.includes("hi")) {
      return "您好！我是您的外贸业务AI助手。我可以帮您处理订单管理、报价计算、文档生成等工作。请告诉我您的需求。";
    }
    
    if (lowerInput.includes("帮助") || lowerInput.includes("help")) {
      return "我可以帮您：\n1. 查询订单状态\n2. 计算报价和成本\n3. 生成外贸文档\n4. 跟踪工作流进度\n5. 回答外贸业务相关问题\n\n请具体描述您需要什么帮助。";
    }
    
    // 默认响应
    return "我已经收到您的消息。作为外贸业务AI助手，我可以帮您处理订单、报价、文档等相关业务。为了更好地帮助您，请提供更具体的信息。";
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <div className="flex items-center space-x-2 mb-6">
        <div className="bg-primary p-2 rounded-lg">
          <Sparkles className="h-6 w-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">外贸AI助手</h1>
          <p className="text-muted-foreground">智能对话，简化外贸业务流程</p>
        </div>
      </div>

      <Card className="flex flex-col h-[calc(100vh-200px)]">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Bot className="mr-2 h-5 w-5" />
            AI业务助手
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start max-w-3/4 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <Avatar className={`h-8 w-8 ${message.role === 'user' ? 'ml-2' : 'mr-2'}`}>
                      {message.role === 'user' ? (
                        <>
                          <AvatarFallback>
                            {user?.firstName?.[0]}{user?.lastName?.[0]}
                          </AvatarFallback>
                        </>
                      ) : (
                        <>
                          <AvatarImage src="/placeholder-bot.jpg" alt="AI Assistant" />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            <Bot className="h-4 w-4" />
                          </AvatarFallback>
                        </>
                      )}
                    </Avatar>
                    <div
                      className={`rounded-lg p-4 max-w-[80%] ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground rounded-tr-none'
                          : 'bg-secondary text-secondary-foreground rounded-tl-none'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{message.content}</div>
                      <div
                        className={`text-xs mt-1 ${
                          message.role === 'user' ? 'text-primary-foreground/70' : 'text-secondary-foreground/70'
                        }`}
                      >
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-start max-w-3/4">
                    <Avatar className="h-8 w-8 mr-2">
                      <AvatarImage src="/placeholder-bot.jpg" alt="AI Assistant" />
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg p-4 bg-secondary text-secondary-foreground rounded-tl-none max-w-[80%]">
                      <div className="flex items-center">
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        AI助手正在思考...
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>
          <div className="p-4 border-t">
            <div className="flex space-x-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="输入您的问题或请求..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="mt-2 text-xs text-muted-foreground flex flex-wrap gap-2">
              <span className="bg-secondary px-2 py-1 rounded">快速操作:</span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setInputValue("查询我的订单状态")}
                className="h-auto p-1 text-xs"
              >
                查询订单
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setInputValue("计算FOB报价")}
                className="h-auto p-1 text-xs"
              >
                计算报价
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setInputValue("生成商业发票")}
                className="h-auto p-1 text-xs"
              >
                生成文档
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setInputValue("如何创建新订单？")}
                className="h-auto p-1 text-xs"
              >
                操作指南
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}