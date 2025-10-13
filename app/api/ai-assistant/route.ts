// app/api/ai-assistant/route.ts
import { NextRequest } from 'next/server';
import { aiAssistantService } from '@/services/trade/AIAssistantService';

export async function POST(request: NextRequest) {
  try {
    const { message, userId } = await request.json();

    if (!message) {
      return Response.json({ error: 'Message is required' }, { status: 400 });
    }

    // 解析用户意图
    const intent = await aiAssistantService.parseIntent(message);
    
    // 生成AI响应
    const response = await aiAssistantService.generateResponse(intent, message);

    // 在实际应用中，这里可能会保存对话记录到数据库
    // await saveConversationToDB(userId, message, response.content);

    return Response.json({
      success: true,
      response: response.content,
      intent: response.intent,
      actions: response.actions,
      data: response.data
    });
  } catch (error) {
    console.error('AI Assistant Error:', error);
    return Response.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      }, 
      { status: 500 }
    );
  }
}

// 可选的GET端点，用于测试
export async function GET() {
  return Response.json({
    message: 'AI Assistant API is running',
    endpoints: {
      POST: '/api/ai-assistant - 处理用户消息并返回AI响应'
    }
  });
}