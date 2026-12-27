# 버스와 열차가 지금 어디 있는지

버스에 두고 내린 물건은 버스와 함께 떠난다. 그래서 **언제 어디서 내렸는지**로 어느 차였는지 짚고, 전화할 때 차량번호와 돌아오는 시각을 말한다.
2026-12-28에 실제로 불러 보고 적었다.

## 우리 서버를 쓰는 방법 (키 없이)

| 주소 | 보내는 것 | 받는 것 |
|---|---|---|
| `POST https://amatda-think.noriya1302.workers.dev/road` | `{"city":"대구","no":"급행1"}` | `say` 보여줄 정류장 이름들, `names` 자료에 적힌 이름 그대로, `at` 정류장의 자리, `routes` 노선. 한 줄은 `[도시, 번호, [정류장 차례], 노선 아이디, [앞 정류장에서 걸리는 시간], 돌아서는 차례, 갈래]` |
| `POST https://amatda-think.noriya1302.workers.dev/bus` | `{"city":"대구","no":"급행1","to":"강창역","at":1000,"day":0}` | `cars` 그때 그 정류장을 지난 차. 한 줄은 `{no 차량번호, stop 지금 정류장, way 어느 쪽, off 어긋난 분, back 다시 오는 때}` |

- `at`은 그날 0시부터 지난 분이다. 오후 4시 40분은 1000이다.
- `at`(정류장의 자리)은 `[위도-33, 경도-124]`에 1만을 곱한 수다. 걸리는 시간은 10초 단위다.
- `city`에는 서울과 국토교통부가 자료를 주는 138개 시군을 넣을 수 있다. "수원", "김천"처럼 이름만 적는다.
- `cars`가 둘 이상이고 `off`가 비슷하면 어느 차인지 모르는 것이다. 차량번호를 말하지 않는다.
- 밤에는 버스가 없어 `cars`가 비어 있다. 이 화면만 건너뛰고 전화로 넘어간다.

## 원래 자료

| 자료 | 주소 | 알아둘 점 |
|---|---|---|
| [버스위치정보](https://www.data.go.kr/data/15098533/openapi.do) | `1613000/BusLcInfoInqireService/getRouteAcctoBusLcList` | `vehicleno` 차량번호, `nodeord` 몇 번째 정류장, `nodenm` 정류장. 대구는 가는 길이 1001부터, 오는 길이 2001부터다 |
| [버스노선정보](https://www.data.go.kr/data/15098529/openapi.do) | `1613000/BusRouteInfoInqireService/getRouteNoList`, `getRouteAcctoThrghSttnList` | 번호로 찾으면 그 숫자가 들어간 노선이 모두 나온다. `routeno`가 숫자일 때도 글자일 때도 있다 |
| [서울 버스위치](https://www.data.go.kr/data/15000332/openapi.do) | `ws.bus.go.kr/api/rest/buspos/getBusPosByRtid` | 국토교통부 자료에는 서울이 없다. `sectOrd`는 마지막으로 지난 정류장의 차례. `https`가 아니라 `http`만 된다 |
| [서울 노선정보](https://www.data.go.kr/data/15000193/openapi.do) | `ws.bus.go.kr/api/rest/busRouteInfo/getBusRouteList`, `getStaionByRoute` | `corpNm`에 **버스 회사와 전화번호**가 함께 들어 있다 |
| [지하철정보](https://www.data.go.kr/data/15098554/openapi.do) | `1613000/SubwayInfo/GetSubwaySttnAcctoSchdulList` | 역마다 출발 시각. 이어 붙이면 열차 한 대의 하루가 된다 |

- 한꺼번에 여러 번 부르면 429로 막힌다. 셋씩, 0.1초 간격으로 부른다.
- 같은 노선은 12초 동안 한 번만 부른다. 하루에 부를 수 있는 횟수가 정해져 있다.

## 써 보고 뺀 자료

- **음식점과 제과점 허가 자료**: 지방자치단체마다 100곳씩 열어 보니 전화번호가 적힌 곳이 대구 달서구 1곳, 서울 강남구 9곳이었다. 가게 번호를 찾는 데는 쓸모가 없다.
- **열차정보**: 기차표에 열차 번호와 자리가 이미 적혀 있다.
- **종관기상관측 시간자료**: 어제까지만 나온다. 오늘 하늘을 그릴 수 없다.
- **정류소정보, 도착정보**: 노선 자료에 정류장의 자리가 있고, 도착 시각은 버스 자리로 셈할 수 있어서 따로 부르지 않는다.
