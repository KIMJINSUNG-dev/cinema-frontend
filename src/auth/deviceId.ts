/***
 * 기기 식별용 deviceId 생성 및 보관을 담당하는 파일
 * 
 * 작성이력
 * -2026-11-17: 파일 생성 및 작성
 ***/
const deviceIdKey = 'cinema.deviceId';

export function getDeviceId() {

    let deviceId = localStorage.getItem(deviceIdKey);

    if (deviceId == null || deviceId.length == 0) {

        deviceId = crypto.randomUUID();
        localStorage.setItem(deviceIdKey, deviceId);
    }

    return deviceId;
}