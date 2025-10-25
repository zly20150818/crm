// services/trade/CountryPortService.ts
// 国家和港口数据服务

// 国家接口
export interface Country {
  code: string;
  name: string;
}

// 港口接口
export interface Port {
  id: string;
  name: string;
  code?: string; // 港口代码
  country: string; // 国家代码
  city?: string; // 所在城市
  type: 'SEAPORT' | 'AIRPORT' | 'LAND'; // 港口类型
}

// 常见国家列表
const COUNTRIES: Country[] = [
  { code: 'CN', name: '中国' },
  { code: 'US', name: '美国' },
  { code: 'GB', name: '英国' },
  { code: 'DE', name: '德国' },
  { code: 'FR', name: '法国' },
  { code: 'JP', name: '日本' },
  { code: 'KR', name: '韩国' },
  { code: 'IN', name: '印度' },
  { code: 'CA', name: '加拿大' },
  { code: 'AU', name: '澳大利亚' },
  { code: 'SG', name: '新加坡' },
  { code: 'MY', name: '马来西亚' },
  { code: 'TH', name: '泰国' },
  { code: 'VN', name: '越南' },
  { code: 'ID', name: '印度尼西亚' },
  { code: 'PH', name: '菲律宾' },
  { code: 'NL', name: '荷兰' },
  { code: 'BE', name: '比利时' },
  { code: 'SE', name: '瑞典' },
  { code: 'NO', name: '挪威' },
  { code: 'DK', name: '丹麦' },
  { code: 'FI', name: '芬兰' },
  { code: 'RU', name: '俄罗斯' },
  { code: 'AE', name: '阿联酋' },
  { code: 'SA', name: '沙特阿拉伯' },
  { code: 'TR', name: '土耳其' },
  { code: 'IL', name: '以色列' },
  { code: 'ZA', name: '南非' },
  { code: 'BR', name: '巴西' },
  { code: 'AR', name: '阿根廷' },
  { code: 'CL', name: '智利' },
  { code: 'MX', name: '墨西哥' },
  { code: 'PE', name: '秘鲁' },
  { code: 'CO', name: '哥伦比亚' },
  { code: 'EG', name: '埃及' },
  { code: 'NG', name: '尼日利亚' },
  { code: 'KE', name: '肯尼亚' },
  { code: 'GH', name: '加纳' },
  { code: 'MA', name: '摩洛哥' },
  { code: 'ES', name: '西班牙' },
  { code: 'IT', name: '意大利' },
  { code: 'CH', name: '瑞士' },
  { code: 'AT', name: '奥地利' },
  { code: 'PL', name: '波兰' },
  { code: 'CZ', name: '捷克' },
  { code: 'HU', name: '匈牙利' },
  { code: 'RO', name: '罗马尼亚' },
  { code: 'BG', name: '保加利亚' },
  { code: 'UA', name: '乌克兰' },
  { code: 'PT', name: '葡萄牙' },
  { code: 'GR', name: '希腊' },
  { code: 'IE', name: '爱尔兰' },
  { code: 'NZ', name: '新西兰' },
  { code: 'BD', name: '孟加拉国' },
  { code: 'PK', name: '巴基斯坦' },
  { code: 'LK', name: '斯里兰卡' },
  { code: 'NP', name: '尼泊尔' },
  { code: 'MM', name: '缅甸' },
  { code: 'KH', name: '柬埔寨' },
  { code: 'LA', name: '老挝' },
  { code: 'BN', name: '文莱' },
  { code: 'MN', name: '蒙古' },
  { code: 'KZ', name: '哈萨克斯坦' },
  { code: 'UZ', name: '乌兹别克斯坦' },
  { code: 'AZ', name: '阿塞拜疆' },
  { code: 'AM', name: '亚美尼亚' },
  { code: 'GE', name: '格鲁吉亚' },
  { code: 'BY', name: '白俄罗斯' },
  { code: 'LT', name: '立陶宛' },
  { code: 'LV', name: '拉脱维亚' },
  { code: 'EE', name: '爱沙尼亚' },
  { code: 'HR', name: '克罗地亚' },
  { code: 'SI', name: '斯洛文尼亚' },
  { code: 'SK', name: '斯洛伐克' },
  { code: 'RS', name: '塞尔维亚' },
  { code: 'ME', name: '黑山' },
  { code: 'MK', name: '北马其顿' },
  { code: 'AL', name: '阿尔巴尼亚' },
  { code: 'BA', name: '波斯尼亚和黑塞哥维那' },
  { code: 'MD', name: '摩尔多瓦' },
  { code: 'MT', name: '马耳他' },
  { code: 'CY', name: '塞浦路斯' },
  { code: 'IS', name: '冰岛' },
  { code: 'LU', name: '卢森堡' },
  { code: 'LI', name: '列支敦士登' },
  { code: 'MC', name: '摩纳哥' },
  { code: 'SM', name: '圣马力诺' },
  { code: 'VA', name: '梵蒂冈' },
  { code: 'AD', name: '安道尔' },
  { code: 'GI', name: '直布罗陀' },
  { code: 'FO', name: '法罗群岛' },
  { code: 'GL', name: '格陵兰' },
  { code: 'PM', name: '圣皮埃尔和密克隆' },
  { code: 'AW', name: '阿鲁巴' },
  { code: 'CW', name: '库拉索' },
  { code: 'SX', name: '荷属圣马丁' },
  { code: 'BQ', name: '荷兰加勒比区' },
  { code: 'GP', name: '瓜德罗普' },
  { code: 'MQ', name: '马提尼克' },
  { code: 'YT', name: '马约特' },
  { code: 'RE', name: '留尼汪' },
  { code: 'MF', name: '法属圣马丁' },
  { code: 'BL', name: '圣巴泰勒米' },
  { code: 'TF', name: '法属南部和南极领地' },
  { code: 'WF', name: '瓦利斯和富图纳' },
  { code: 'PF', name: '法属波利尼西亚' },
  { code: 'NC', name: '新喀里多尼亚' },
  { code: 'CK', name: '库克群岛' },
  { code: 'NU', name: '纽埃' },
  { code: 'TK', name: '托克劳' },
  { code: 'GG', name: '根西' },
  { code: 'JE', name: '泽西' },
  { code: 'IM', name: '马恩岛' },
  { code: 'AX', name: '奥兰' },
  { code: 'SJ', name: '斯瓦尔巴和扬马延' },
  { code: 'CC', name: '科科斯（基林）群岛' },
  { code: 'CX', name: '圣诞岛' },
  { code: 'NF', name: '诺福克岛' },
  { code: 'PN', name: '皮特凯恩群岛' },
  { code: 'GS', name: '南乔治亚和南桑威奇群岛' },
  { code: 'TC', name: '特克斯和凯科斯群岛' },
  { code: 'MS', name: '蒙特塞拉特' },
  { code: 'VG', name: '英属维尔京群岛' },
  { code: 'VI', name: '美属维尔京群岛' },
  { code: 'PR', name: '波多黎各' },
  { code: 'GU', name: '关岛' },
  { code: 'AS', name: '美属萨摩亚' },
  { code: 'MP', name: '北马里亚纳群岛' },
  { code: 'UM', name: '美国本土外小岛屿' },
  { code: 'HM', name: '赫德岛和麦克唐纳群岛' },
  { code: 'AQ', name: '南极洲' }
];

// 中国主要港口列表
const CHINA_PORTS: Port[] = [
  { id: 'SHANGHAI', name: '上海港', code: 'CNSHG', country: 'CN', city: '上海', type: 'SEAPORT' },
  { id: 'NINGBO', name: '宁波港', code: 'CNNGB', country: 'CN', city: '宁波', type: 'SEAPORT' },
  { id: 'SHENZHEN', name: '深圳港', code: 'CNSZX', country: 'CN', city: '深圳', type: 'SEAPORT' },
  { id: 'GUANGZHOU', name: '广州港', code: 'CNHND', country: 'CN', city: '广州', type: 'SEAPORT' },
  { id: 'QINGDAO', name: '青岛港', code: 'CNTAO', country: 'CN', city: '青岛', type: 'SEAPORT' },
  { id: 'TIANJIN', name: '天津港', code: 'CNTXG', country: 'CN', city: '天津', type: 'SEAPORT' },
  { id: 'DALIAN', name: '大连港', code: 'CNDLC', country: 'CN', city: '大连', type: 'SEAPORT' },
  { id: 'XIAMEN', name: '厦门港', code: 'CNXMN', country: 'CN', city: '厦门', type: 'SEAPORT' },
  { id: 'FUZHOU', name: '福州港', code: 'CNFOC', country: 'CN', city: '福州', type: 'SEAPORT' },
  { id: 'LIANYUNGANG', name: '连云港', code: 'CNLYG', country: 'CN', city: '连云港', type: 'SEAPORT' },
  { id: 'NANTONG', name: '南通港', code: 'CNNTG', country: 'CN', city: '南通', type: 'SEAPORT' },
  { id: 'ZHENJIANG', name: '镇江港', code: 'CNZJG', country: 'CN', city: '镇江', type: 'SEAPORT' },
  { id: 'NANJING', name: '南京港', code: 'CNNKG', country: 'CN', city: '南京', type: 'SEAPORT' },
  { id: 'WUHAN', name: '武汉港', code: 'CNWUH', country: 'CN', city: '武汉', type: 'SEAPORT' },
  { id: 'CHONGQING', name: '重庆港', code: 'CNCQG', country: 'CN', city: '重庆', type: 'SEAPORT' },
  { id: 'YINGKOU', name: '营口港', code: 'CNYKG', country: 'CN', city: '营口', type: 'SEAPORT' },
  { id: 'JINZHOU', name: '锦州港', code: 'CNJNZ', country: 'CN', city: '锦州', type: 'SEAPORT' },
  { id: 'QINHUANGDAO', name: '秦皇岛港', code: 'CNSJG', country: 'CN', city: '秦皇岛', type: 'SEAPORT' },
  { id: 'TANGSHAN', name: '唐山港', code: 'CNTSG', country: 'CN', city: '唐山', type: 'SEAPORT' },
  { id: 'HUANGHUA', name: '黄骅港', code: 'CNHHG', country: 'CN', city: '黄骅', type: 'SEAPORT' }
];

// 其他国家主要港口列表
const OTHER_PORTS: Port[] = [
  // 美国港口
  { id: 'LOS_ANGELES', name: '洛杉矶港', code: 'USLAX', country: 'US', city: '洛杉矶', type: 'SEAPORT' },
  { id: 'LONG_BEACH', name: '长滩港', code: 'USLGB', country: 'US', city: '长滩', type: 'SEAPORT' },
  { id: 'NEW_YORK', name: '纽约港', code: 'USNYC', country: 'US', city: '纽约', type: 'SEAPORT' },
  { id: 'NEWARK', name: '新泽西港', code: 'USNWK', country: 'US', city: '新泽西', type: 'SEAPORT' },
  { id: 'SAVANNAH', name: '萨凡纳港', code: 'USSAV', country: 'US', city: '萨凡纳', type: 'SEAPORT' },
  
  // 欧洲港口
  { id: 'ROTTERDAM', name: '鹿特丹港', code: 'NLRTM', country: 'NL', city: '鹿特丹', type: 'SEAPORT' },
  { id: 'ANTWERP', name: '安特卫普港', code: 'BEANR', country: 'BE', city: '安特卫普', type: 'SEAPORT' },
  { id: 'HAMBURG', name: '汉堡港', code: 'DEHAM', country: 'DE', city: '汉堡', type: 'SEAPORT' },
  
  // 日本港口
  { id: 'TOKYO', name: '东京港', code: 'JPTYO', country: 'JP', city: '东京', type: 'SEAPORT' },
  { id: 'YOKOHAMA', name: '横滨港', code: 'JPYOK', country: 'JP', city: '横滨', type: 'SEAPORT' },
  
  // 韩国港口
  { id: 'BUSAN', name: '釜山港', code: 'KRPUS', country: 'KR', city: '釜山', type: 'SEAPORT' },
  
  // 新加坡港口
  { id: 'SINGAPORE', name: '新加坡港', code: 'SGSIN', country: 'SG', city: '新加坡', type: 'SEAPORT' }
];

// 所有港口列表
const ALL_PORTS: Port[] = [...CHINA_PORTS, ...OTHER_PORTS];

export class CountryPortService {
  /**
   * 获取国家列表
   */
  getCountries(): Country[] {
    return COUNTRIES;
  }

  /**
   * 根据国家代码获取国家名称
   */
  getCountryName(code: string): string {
    const country = COUNTRIES.find(c => c.code === code);
    return country ? country.name : code;
  }

  /**
   * 获取港口列表
   */
  getPorts(): Port[] {
    return ALL_PORTS;
  }

  /**
   * 根据国家代码获取相关港口
   */
  getPortsByCountry(countryCode: string): Port[] {
    return ALL_PORTS.filter(port => port.country === countryCode);
  }

  /**
   * 根据港口ID获取港口信息
   */
  getPortById(id: string): Port | undefined {
    return ALL_PORTS.find(port => port.id === id);
  }

  /**
   * 根据港口代码获取港口信息
   */
  getPortByCode(code: string): Port | undefined {
    return ALL_PORTS.find(port => port.code === code);
  }

  /**
   * 搜索港口（按名称）
   */
  searchPorts(query: string): Port[] {
    const lowerQuery = query.toLowerCase();
    return ALL_PORTS.filter(port => 
      port.name.toLowerCase().includes(lowerQuery) || 
      (port.code && port.code.toLowerCase().includes(lowerQuery)) ||
      (port.city && port.city.toLowerCase().includes(lowerQuery))
    );
  }
}

// 导出默认实例
export const countryPortService = new CountryPortService();