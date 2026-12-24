# 카카오맵

지도를 띄우고 장소 이름을 찾는다. [지도 Web SDK 안내](https://apis.map.kakao.com/web/guide/), [카카오맵 설정](https://developers.kakao.com/docs/ko/kakaomap/common)

```html
<script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=JAVASCRIPT_KEY&libraries=services"></script>
```

`services`를 붙이면 장소 검색과 주소를 좌표로 바꾸는 기능을 쓸 수 있다. 좌표는 `new kakao.maps.LatLng(위도, 경도)` 순서다.

## 지도가 안 뜰 때
1. **앱 주소 등록:** 카카오 디벨로퍼스 앱의 JavaScript 키에 게시한 주소(`https://이름.baze.cloud`)를 등록해야 한다. 등록하지 않은 주소에서는 뜨지 않는다. 출품용 주소가 정해지면 새로 등록한다.
2. **카카오맵 사용 설정**이 켜져 있는지 본다.
3. **REST API 키를 넣지 않았는지** 본다. 지도에는 JavaScript 키만 쓴다.

## 비용
무료 사용량은 개발자 계정에서 카카오맵을 **처음 켠 앱 하나**에만 준다. 다 쓰면 429 오류가 난다. 새 앱을 만들지 말고 지금 "아맞다" 앱을 계속 쓴다.

JavaScript 키는 화면 코드에 드러나는 키라서 주소 등록이 자물쇠 노릇을 한다. 그래도 이 저장소에는 적지 않는다.
