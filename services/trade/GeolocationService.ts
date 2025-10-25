// services/trade/GeolocationService.ts
// 地理位置服务，用于计算距离等

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export class GeolocationService {
  /**
   * 使用Haversine公式计算两点之间的距离（单位：公里）
   * @param coord1 第一个点的坐标
   * @param coord2 第二个点的坐标
   * @returns 两点之间的距离（公里）
   */
  calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
    const R = 6371; // 地球半径（公里）
    
    const lat1 = this.toRadians(coord1.latitude);
    const lon1 = this.toRadians(coord1.longitude);
    const lat2 = this.toRadians(coord2.latitude);
    const lon2 = this.toRadians(coord2.longitude);
    
    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return R * c;
  }
  
  /**
   * 将角度转换为弧度
   * @param degrees 角度
   * @returns 弧度
   */
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
  
  /**
   * 根据城市名称获取近似坐标
   * 注意：这是一个简化的实现，实际应用中应该使用地理编码API
   * @param cityName 城市名称
   * @returns 城市的近似坐标
   */
  getCoordinatesForCity(cityName: string): Coordinates | null {
    // 简化的城市坐标数据库
    const cityCoordinates: Record<string, Coordinates> = {
      // 中国主要城市
      '上海': { latitude: 31.2304, longitude: 121.4737 },
      '上海港': { latitude: 31.2304, longitude: 121.4737 },
      '深圳': { latitude: 22.5431, longitude: 114.0579 },
      '深圳港': { latitude: 22.5431, longitude: 114.0579 },
      '广州': { latitude: 23.1291, longitude: 113.2644 },
      '广州港': { latitude: 23.1291, longitude: 113.2644 },
      '宁波': { latitude: 29.8683, longitude: 121.5440 },
      '宁波港': { latitude: 29.8683, longitude: 121.5440 },
      '青岛': { latitude: 36.0671, longitude: 120.3826 },
      '青岛港': { latitude: 36.0671, longitude: 120.3826 },
      '天津': { latitude: 39.3434, longitude: 117.3616 },
      '天津港': { latitude: 39.3434, longitude: 117.3616 },
      '大连': { latitude: 38.9140, longitude: 121.6147 },
      '大连港': { latitude: 38.9140, longitude: 121.6147 },
      
      // 国外主要城市和港口
      '洛杉矶': { latitude: 34.0522, longitude: -118.2437 },
      '洛杉矶港': { latitude: 34.0522, longitude: -118.2437 },
      '长滩': { latitude: 33.7667, longitude: -118.1889 },
      '长滩港': { latitude: 33.7667, longitude: -118.1889 },
      '纽约': { latitude: 40.7128, longitude: -74.0060 },
      '纽约港': { latitude: 40.7128, longitude: -74.0060 },
      '鹿特丹': { latitude: 51.9225, longitude: 4.47917 },
      '鹿特丹港': { latitude: 51.9225, longitude: 4.47917 },
      '汉堡': { latitude: 53.5511, longitude: 9.9937 },
      '汉堡港': { latitude: 53.5511, longitude: 9.9937 },
      '东京': { latitude: 35.6762, longitude: 139.6503 },
      '东京港': { latitude: 35.6762, longitude: 139.6503 },
      '横滨': { latitude: 35.4437, longitude: 139.6380 },
      '横滨港': { latitude: 35.4437, longitude: 139.6380 },
      '釜山': { latitude: 35.1796, longitude: 129.0756 },
      '釜山港': { latitude: 35.1796, longitude: 129.0756 },
      '新加坡': { latitude: 1.3521, longitude: 103.8198 },
      '新加坡港': { latitude: 1.3521, longitude: 103.8198 },
    };
    
    // 尝试精确匹配
    const exactMatch = cityCoordinates[cityName];
    if (exactMatch) {
      return exactMatch;
    }
    
    // 尝试模糊匹配（包含城市名）
    const lowerCityName = cityName.toLowerCase();
    for (const [key, coords] of Object.entries(cityCoordinates)) {
      if (key.toLowerCase().includes(lowerCityName) || lowerCityName.includes(key.toLowerCase())) {
        return coords;
      }
    }
    
    return null;
  }
  
  /**
   * 计算出口方到装运港的距离
   * @param exporterAddress 出口方地址
   * @param portCity 装运港城市
   * @returns 距离（公里）
   */
  calculateExporterToPortDistance(exporterAddress: string, portCity: string): number | null {
    // 这是一个简化的实现，实际应用中应该使用地理编码API获取精确坐标
    // 然后计算两点之间的距离
    
    // 从出口方地址中提取城市信息（简化实现）
    const exporterCity = this.extractCityFromAddress(exporterAddress);
    if (!exporterCity) {
      return null;
    }
    
    // 获取城市坐标
    const exporterCoords = this.getCoordinatesForCity(exporterCity);
    const portCoords = this.getCoordinatesForCity(portCity);
    
    if (!exporterCoords || !portCoords) {
      return null;
    }
    
    // 计算距离
    return this.calculateDistance(exporterCoords, portCoords);
  }
  
  /**
   * 从地址中提取城市信息（简化实现）
   * @param address 地址
   * @returns 城市名称
   */
  private extractCityFromAddress(address: string): string | null {
    // 简化的城市提取逻辑
    const cities = ['上海', '深圳', '广州', '宁波', '青岛', '天津', '大连'];
    
    for (const city of cities) {
      if (address.includes(city)) {
        return city;
      }
    }
    
    return null;
  }
}

// 导出默认实例
export const geolocationService = new GeolocationService();