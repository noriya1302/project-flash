# 국토교통부 버스노선 (TAGO)

버스 번호가 기억나지 않을 때, **탄 정류장과 내린 정류장을 모두 지나는 버스만** 남긴다. 무료다. [공공데이터포털 설명](https://www.data.go.kr/data/15098529/openapi.do)

| 항목 | 값 |
|---|---|
| 기본 주소 | `https://apis.data.go.kr/1613000/BusRouteInfoInqireService` |
| 답 형식 | `_type=json` 또는 `xml` |
| 하루 횟수 | 기능마다 10,000건 |
| 활용신청 | 2026-12-24 승인. 2028-12-24까지 |

## 기능

| 주소 | 하는 일 | 꼭 보내는 값 | 받는 값 |
|---|---|---|---|
| `/getCtyCodeList` | 되는 도시 목록 | `serviceKey` | `citycode`, `cityname` |
| `/getRouteNoList` | 도시의 버스 목록 | `serviceKey`, `cityCode` | `routeid`, `routeno`, `routetp`, `startnodenm`, `endnodenm` |
| `/getRouteAcctoThrghSttnList` | 버스가 서는 정류장 | `serviceKey`, `cityCode`, `routeId` | `nodeid`, `nodenm`, `nodeord`, `gpslati`, `gpslong`, `updowncd` |
| `/getRouteInfoIem` | 버스 하나의 정보 | `serviceKey`, `cityCode`, `routeId` | 첫차, 막차, 배차 간격 |

대구의 `cityCode`는 `22`다. **세종이 되는지는 아직 모른다.** `/getCtyCodeList`에서 확인한다.

## 이렇게 쓴다
정류장 이름으로 버스를 바로 찾는 기능은 없다. 사용자가 물어볼 때마다 모든 버스를 부르면 느리다. 그래서 **대구 버스와 정류장을 한 번만 받아 앱 데이터베이스에 저장해 두고** 거기서 찾는다.

버스 번호를 찾으면 [`phonebook/bus-routes.csv`](../phonebook/bus-routes.csv)에서 버스 회사와 전화번호를 찾는다. 서울, 경기, 부산, 대구, 충남, 경남, 제주가 들어 있다.

## 주의할 점
- 답이 하나면 목록이 아니라 값 하나로 오거나, 없으면 빈 글자로 올 수 있다. 세 경우를 모두 다룬다.
- 탄 정류장의 `nodeord`가 내린 정류장보다 앞이어야 한다. 반대면 반대 방향 버스다.
- 같은 이름의 정류장이 길 양쪽에 있다. `nodeid`가 아니라 이름으로 찾은 뒤 차례를 본다.
- 한 번호를 여러 회사가 함께 운행하기도 한다. 그때는 회사마다 물어봐야 한다.
- 남은 버스가 여럿이면 "급행1이었나요?"처럼 하나씩 묻는다. "모르겠어요"를 꼭 둔다.
