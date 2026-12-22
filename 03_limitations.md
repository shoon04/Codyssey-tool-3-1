# 프로젝트 3 | 노코드 한계 및 AI 코드 활용

**AI Study Assistant · 2026-12-22**

## 1. 미구현 기능 및 본인 의견
### 개인별 동적 복습 일정
> 대학 수업이 보통 2시간 내외이며, 해당 수업이 끝난 후 개인 공부를 1시간 이상은 할 것이기도 하며, 제작 과정에서 확인한 토큰 사용량을 고려했을 때 3시간 단위로 자동으로 활동하게 하는 것이 적합하다 생각한다.

기술적 해석: 3시간은 자동화 확인 주기이며 개별 복습 날짜가 아니다. 이해도, 오답 횟수, 복습 이력에 따른 날짜 계산은 기존 Make에 구현되지 않았다. 추가 본인 의견: “시도하지 않았다. 학습의 모든 방향을 돕기에는 개인의 상황을 모두 고려할 수는 없을 것이기에 한 번의 복습 날짜 계산이면 충분하다고 생각했다.” 따라서 구현 실패가 아니라 개인 상황을 모두 반영하기 어렵다는 판단에 따른 범위 제한이다. 기존 시스템에 복습 날짜 계산이 구현되었다는 의미는 아니며, 아래 독립 코드 실험에서 단일 예정일을 계산한다.

### 심화 공식 및 풀이 검증
> 개념적인 요소에 있어서는 정확하게 설명하지만, 문제 풀이에 사용되는 추가 공식 및 변형은 제공하지 않는다.

기술적 해석: 생성 결과에 대한 사용자의 관찰이며 독립적인 수학 검증 기능은 구현하지 않았다. 프롬프트 개선만으로 정확성을 보장할 수 없다.

### 사용자 정의 항목의 동적 연동
> 항목이 고정되어있기에 내가 그때그떄 추가로 작성하고 싶은 기록에 관해 작성이 불가하다. 별도로 직접 표기할 수는 있지만 AI를 그떄그떄 자동으로 활용은 불가하다.

기술적 해석: 고정된 A:J 입력 및 AI 매핑 구조로 새 열의 자동 반영 기능은 구현되지 않았다. 세 기능 모두 현재 구현 범위의 한계이며 노코드 전체의 불가능성이나 실제 구현 실패를 주장하지 않는다.

## 2. AI 코드 요청 (자동화)
현재 Make와 Google Sheets를 활용하여 AI Study Assistant를 제작하고 있다. 기존 시스템은 학습 기록을 AI로 분석하고 집중 복습과 일반 복습으로 분류하지만, 개인별 복습 일정을 계산하는 기능은 구현하지 않았다.

다음 조건을 충족하는 JavaScript 코드를 작성해 줘.

1. 학습 날짜, 이해도(1~5), 오답 횟수, 복습 완료 횟수를 입력받는다.
2. 이해도가 낮거나 오답 횟수가 많으면 복습 간격을 단축한다.
3. 복습 완료 횟수가 증가하면 복습 간격을 늘린다.
4. 다음 복습 예정일, 복습 간격, 복습 우선순위를 반환한다.
5. 잘못된 입력값에 대한 예외 처리를 포함한다.
6. 외부 라이브러리나 유료 API를 사용하지 않는다.
7. 코드의 작동 원리와 자동화 시스템에 적용하는 방법을 설명한다.

## 3. 받은 코드 및 적용 위치
AI가 생성한 JavaScript 함수와 테스트를 독립 Node.js 환경에서 실행하였다. 기존 Make 모듈에는 삽입하지 않았다. 현재 입력에는 오답 횟수와 복습 완료 횟수의 독립 숫자 필드가 없어 실제 통합에는 데이터 구조 및 매핑 변경이 필요하다. Make 내부 코드 삽입 가능 여부 자체는 검증하지 않았다.

[생성 코드 및 테스트](code/review_schedule.js) · [실행 결과](code/review_schedule_test.txt)

```javascript
function calculateReviewSchedule(studyDate, understanding, wrongCount, reviewCount) {
    if (typeof studyDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(studyDate)) throw new Error('날짜 형식이 올바르지 않습니다.');
    const date = new Date(studyDate + 'T00:00:00Z');
    if (isNaN(date.getTime()) || date.toISOString().slice(0,10) !== studyDate) throw new Error('유효하지 않은 날짜입니다.');
    if (!Number.isInteger(understanding) || understanding < 1 || understanding > 5) throw new Error('이해도는 1~5 사이의 정수여야 합니다.');
    if (!Number.isInteger(wrongCount) || wrongCount < 0 || !Number.isInteger(reviewCount) || reviewCount < 0) throw new Error('횟수는 0 이상의 정수여야 합니다.');
    const baseIntervals = {1:1,2:2,3:3,4:5,5:7};
    const wrongPenalty = Math.min(wrongCount,4);
    const reviewBonus = Math.min(reviewCount,5)*2;
    const interval = Math.max(1,Math.min(30,baseIntervals[understanding]-wrongPenalty+reviewBonus));
    let priority;
    if (understanding <= 2 || wrongCount >= 3) priority = '높음';
    else if (understanding === 3 || wrongCount >= 1) priority = '보통';
    else priority = '낮음';
    date.setUTCDate(date.getUTCDate()+interval);
    return {nextReviewDate:date.toISOString().slice(0,10),reviewInterval:interval,priority};
}
if (require.main === module) {
 const assert = require('node:assert/strict');
 const cases = [
 ['A',['2026-12-22',1,4,0],['2026-12-23',1,'높음']],
 ['B',['2026-12-22',3,1,1],['2026-12-26',4,'보통']],
 ['C',['2026-12-22',5,0,0],['2026-12-29',7,'낮음']],
 ['D',['2026-12-22',5,0,3],['2027-01-04',13,'낮음']],
 ['E',['2026-12-22',6,0,0],null],
 ['F',['2026-02-30',3,0,0],null],
 ['G',['2026-12-22',3,-1,0],null],
 ['H',['2026-12-22',5,0,100],['2027-01-08',17,'낮음']]];
 for(const [id,args,expected] of cases){
 if(expected){const result=calculateReviewSchedule(...args);assert.deepEqual(Object.values(result),expected);console.log(id,'PASS',JSON.stringify(result));}
 else {assert.throws(()=>calculateReviewSchedule(...args));try{calculateReviewSchedule(...args)}catch(e){console.log(id,'PASS',e.message)}}
 }
 console.log('8/8 PASS');
}
module.exports = {calculateReviewSchedule};
```

## 4. 실행 결과
```text
A PASS {"nextReviewDate":"2026-12-23","reviewInterval":1,"priority":"높음"}
B PASS {"nextReviewDate":"2026-12-26","reviewInterval":4,"priority":"보통"}
C PASS {"nextReviewDate":"2026-12-29","reviewInterval":7,"priority":"낮음"}
D PASS {"nextReviewDate":"2027-01-04","reviewInterval":13,"priority":"낮음"}
E PASS 이해도는 1~5 사이의 정수여야 합니다.
F PASS 유효하지 않은 날짜입니다.
G PASS 횟수는 0 이상의 정수여야 합니다.
H PASS {"nextReviewDate":"2027-01-08","reviewInterval":17,"priority":"낮음"}
8/8 PASS
```

정상 입력 5건, 예외 입력 3건, 총 8건 통과. 날짜 경계 및 잘못된 입력을 검증하였다. 기본 간격 1/2/3/5/7일, 오답 감점 최대 4일, 복습 보너스 최대 10일은 AI가 정한 실험 규칙이며 교육학적 최적성을 검증한 것은 아니다. 실제 운영에서는 최근 복습일을 반영하는 개선이 필요하다. 기존 자동화 통합 및 실사용 검증은 수행하지 않았다.
