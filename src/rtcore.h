#pragma once
#include<cstdint>
#include<cstddef>
using RTCDevice=void*;using RTCScene=void*;using RTCGeometry=void*;
struct alignas(16) RTCRay{float org_x,org_y,org_z,tnear,dir_x,dir_y,dir_z,time,tfar;unsigned mask,id,flags;};
struct alignas(16) RTCHit{float Ng_x,Ng_y,Ng_z,u,v;unsigned primID,geomID,instID[16];};
struct alignas(16) RTCRayHit{RTCRay ray;RTCHit hit;};
constexpr unsigned RTC_BUFFER_TYPE_VERTEX=1,RTC_BUFFER_TYPE_INDEX=0,RTC_INVALID_GEOMETRY_ID=0xffffffffu,RTC_FORMAT_FLOAT3=0x9003,RTC_FORMAT_UINT3=0x5003,RTC_GEOMETRY_TYPE_TRIANGLE=0,RTC_BUILD_QUALITY_LOW=0,RTC_BUILD_QUALITY_REFIT=3,RTC_SCENE_FLAG_DYNAMIC=1;
extern "C"{
RTCDevice rtcNewDevice(const char*);
void rtcReleaseDevice(RTCDevice);
RTCScene rtcNewScene(RTCDevice);
void rtcReleaseScene(RTCScene);
void rtcSetSceneFlags(RTCScene,unsigned);
void rtcSetSceneBuildQuality(RTCScene,unsigned);
void rtcCommitScene(RTCScene);
void rtcIntersect1(RTCScene,RTCRayHit*,const void*);
void rtcOccluded1(RTCScene,RTCRay*,const void*);
RTCGeometry rtcNewGeometry(RTCDevice,unsigned);
void rtcSetSharedGeometryBuffer(RTCGeometry,unsigned,unsigned,unsigned,const void*,size_t,size_t,size_t);
void rtcSetGeometryBuildQuality(RTCGeometry,unsigned);
void rtcCommitGeometry(RTCGeometry);
unsigned rtcAttachGeometry(RTCScene,RTCGeometry);
void rtcReleaseGeometry(RTCGeometry);
RTCGeometry rtcGetGeometry(RTCScene,unsigned);
void rtcUpdateGeometryBuffer(RTCGeometry,unsigned,unsigned);
}
