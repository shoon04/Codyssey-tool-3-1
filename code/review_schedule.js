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
