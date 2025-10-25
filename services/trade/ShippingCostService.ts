// services/trade/ShippingCostService.ts
// 运输费用计算服务

import { geolocationService, Coordinates } from './GeolocationService';
import { TradeTerms } from '@/types/trade';

export interface ShippingCostParams {
  // 货物信息
  weight: number;        // 总重量(kg)
  volume: number;        // 总体积(m³)
  
  // 路线信息
  originPortId: string;  // 装运港ID
  destinationPortId: string; // 目的港ID
  
  // 贸易条款
  tradeTerms: TradeTerms;
  
  // 货币
  currency: string;
}

export interface ShippingCostResult {
  domesticFreight: number;      // 国内运费
  internationalFreight: number; // 国际运费
  insurance: number;            // 保险费
  handlingFee: number;         // 手续费
  totalCost: number;           // 总费用
  distance: number;            // 运输距离(公里)
  estimatedTransitTime: number; // 预计运输时间(天)
}

export class ShippingCostService {
  /**
   * 计算运输费用
   * @param params 运输费用计算参数
   * @returns 运输费用计算结果
   */
  async calculateShippingCost(params: ShippingCostParams): Promise<ShippingCostResult> {
    // 获取港口坐标信息
    const originPort = await this.getPortCoordinates(params.originPortId, 'origin');
    const destinationPort = await this.getPortCoordinates(params.destinationPortId, 'destination');
    
    // 计算距离
    let distance = 0;
    if (originPort && destinationPort) {
      distance = geolocationService.calculateDistance(originPort, destinationPort);
    }
    
    // 计算国内运费
    const domesticFreight = this.calculateDomesticFreight(params.weight, params.volume);
    
    // 计算国际运费
    const internationalFreight = this.calculateInternationalFreight(
      params.weight, 
      params.volume, 
      distance, 
      params.tradeTerms
    );
    
    // 计算保险费
    const insurance = this.calculateInsurance(
      domesticFreight + internationalFreight, 
      params.tradeTerms
    );
    
    // 计算手续费
    const handlingFee = this.calculateHandlingFee(
      domesticFreight + internationalFreight + insurance
    );
    
    // 计算总费用
    const totalCost = domesticFreight + internationalFreight + insurance + handlingFee;
    
    // 估算运输时间
    const estimatedTransitTime = this.estimateTransitTime(distance, params.tradeTerms);
    
    return {
      domesticFreight,
      internationalFreight,
      insurance,
      handlingFee,
      totalCost,
      distance,
      estimatedTransitTime
    };
  }
  
  /**
   * 获取港口坐标
   * @param portId 港口ID
   * @param portType 港口类型(origin/destination)
   * @returns 坐标信息
   */
  private async getPortCoordinates(portId: string, portType: 'origin' | 'destination'): Promise<Coordinates | null> {
    try {
      // 这里应该调用实际的API获取港口坐标
      // 暂时使用模拟数据
      const response = await fetch(`/api/${portType === 'origin' ? 'origin-ports' : 'destination-ports'}/${portId}`);
      if (!response.ok) {
        return null;
      }
      
      const data = await response.json();
      const port = data.port || data.ports?.[0];
      
      if (port?.latitude && port?.longitude) {
        return {
          latitude: port.latitude,
          longitude: port.longitude
        };
      }
      
      // 如果没有坐标数据，尝试从城市名称获取近似坐标
      if (port?.city) {
        return geolocationService.getCoordinatesForCity(port.city);
      }
      
      return null;
    } catch (error) {
      console.error(`获取${portType}港口坐标失败:`, error);
      return null;
    }
  }
  
  /**
   * 计算国内运费
   * @param weight 重量(kg)
   * @param volume 体积(m³)
   * @returns 国内运费
   */
  private calculateDomesticFreight(weight: number, volume: number): number {
    // 计算计费重量（取重量和体积重量的较大值）
    // 体积重量计算：1m³ = 167kg（空运标准）
    const volumeWeight = volume * 167;
    const chargeableWeight = Math.max(weight, volumeWeight);
    
    // 基础费率（元/kg）
    const baseRate = 1.5;
    
    // 燃油附加费（15%）
    const fuelSurchargeRate = 0.15;
    
    // 处理费（最低50元）
    const handlingFee = Math.max(50, chargeableWeight * 0.2);
    
    const baseFreight = chargeableWeight * baseRate;
    const fuelSurcharge = baseFreight * fuelSurchargeRate;
    
    return baseFreight + fuelSurcharge + handlingFee;
  }
  
  /**
   * 计算国际运费
   * @param weight 重量(kg)
   * @param volume 体积(m³)
   * @param distance 距离(公里)
   * @param tradeTerms 贸易条款
   * @returns 国际运费
   */
  private calculateInternationalFreight(
    weight: number, 
    volume: number, 
    distance: number, 
    tradeTerms: TradeTerms
  ): number {
    // 非CIF和DDP条件下，国际运费由客户承担
    if (tradeTerms !== TradeTerms.CIF && tradeTerms !== TradeTerms.DDP) {
      return 0;
    }
    
    // 计算计费重量（海运标准：1m³ = 1000kg）
    const volumeWeight = volume * 1000;
    const chargeableWeight = Math.max(weight, volumeWeight);
    
    // 基础海运费率（美元/kg）
    let baseRate = 2.0;
    
    // 根据距离调整费率
    if (distance > 15000) {
      baseRate = 3.0; // 超长距离
    } else if (distance > 10000) {
      baseRate = 2.5; // 长距离
    } else if (distance > 5000) {
      baseRate = 2.2; // 中长距离
    } else if (distance > 2000) {
      baseRate = 2.0; // 中距离
    } else {
      baseRate = 1.8; // 短距离
    }
    
    // 燃油附加费（12%）
    const fuelSurchargeRate = 0.12;
    
    // 文件费（固定50美元）
    const documentationFee = 50;
    
    const baseFreight = chargeableWeight * baseRate;
    const fuelSurcharge = baseFreight * fuelSurchargeRate;
    
    return baseFreight + fuelSurcharge + documentationFee;
  }
  
  /**
   * 计算保险费
   * @param baseAmount 基础金额
   * @param tradeTerms 贸易条款
   * @returns 保险费
   */
  private calculateInsurance(baseAmount: number, tradeTerms: TradeTerms): number {
    // CIF条件下保险费通常为基础金额的1.1%
    if (tradeTerms === TradeTerms.CIF) {
      return baseAmount * 0.011;
    }
    
    // DDP条件下保险费通常为基础金额的1.3%
    if (tradeTerms === TradeTerms.DDP) {
      return baseAmount * 0.013;
    }
    
    // FOB条件下客户通常自己购买保险
    return 0;
  }
  
  /**
   * 计算手续费
   * @param baseAmount 基础金额
   * @returns 手续费
   */
  private calculateHandlingFee(baseAmount: number): number {
    // 手续费率为2%
    return baseAmount * 0.02;
  }
  
  /**
   * 估算运输时间
   * @param distance 距离(公里)
   * @param tradeTerms 贸易条款
   * @returns 预计运输时间(天)
   */
  private estimateTransitTime(distance: number, tradeTerms: TradeTerms): number {
    // 基础运输速度（公里/天）
    let speed = 500; // 默认海运速度
    
    // 根据贸易条款调整速度
    switch (tradeTerms) {
      case TradeTerms.EXW:
      case TradeTerms.FOB:
        speed = 500; // 海运
        break;
      case TradeTerms.CIF:
        speed = 500; // 海运
        break;
      case TradeTerms.DDP:
        speed = 500; // 海运
        break;
      default:
        speed = 500;
    }
    
    // 计算基础运输时间
    let transitTime = distance / speed;
    
    // 添加处理时间（3天）
    transitTime += 3;
    
    // 添加清关时间（5天）
    transitTime += 5;
    
    return Math.ceil(transitTime);
  }
}

// 导出默认实例
export const shippingCostService = new ShippingCostService();