// 모든 시세는 화면 시연용 가상 데이터입니다.
export type Stock = {
  id: string
  name: string
  price: string
  change: number
  initial: string
  color: string
  overseas?: boolean
}

export const INITIAL_STOCKS: Stock[] = [
  { id: 'oci', name: 'OCI홀딩스', price: '182,200원', change: -1.4, initial: 'O', color: '#e5303a' },
  { id: 'ivf', name: '뉴젠IVF 그룹', price: '434원', change: -5.7, initial: 'N', color: '#5b6b7f', overseas: true },
  { id: 'qcy', name: '퀀텀 사이버 NV', price: '1,278원', change: 3.7, initial: 'Q', color: '#2aa198', overseas: true },
  { id: 'sec', name: '삼성전자', price: '182,400원', change: -2.4, initial: 'S', color: '#1f3fa8' },
  { id: 'tgr', name: 'TIGER 배당커버드콜액티브', price: '14,395원', change: -1.3, initial: 'T', color: '#f07a12' },
  { id: 'skh', name: 'SK하이닉스', price: '612,000원', change: 0.8, initial: 'H', color: '#d8322f' },
  { id: 'nvd', name: '엔비디아', price: '263,410원', change: 1.9, initial: 'N', color: '#5a9e1a', overseas: true },
]

export const CATEGORY_TABS = ['최근 본', '배당주식', '양자', '국내차', '전기설비']
