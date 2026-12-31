// Index zero is the default orbit and has the dense 36-angle fallback.
export const chapters=[
 {name:'Iftar',time:84.13,focusTime:84.38,pose:[66,43.3,8.65,-9.83,5.21,2.42,1.96]},
 {name:'Sehri',time:12.38,focusTime:12.12,pose:[165.2,26.3,12.64,-7.44,25.42,2.89,2.1]},
 {name:'Fajr',time:20.71,pose:[126,22,54,10,13.7,9.6,2.12]},
 {name:'Pond',time:26.43,pose:[184,25,8.16,-7.411,31.18,.48,1.841]},
 {name:'Paddy',time:39.01,pose:[198,30,26.5,-25.02,30.45,2.22,2.22]},
 {name:'Lane',time:42.86,pose:[184,20.1,12.42,16.44,29.041,2.38,2.05]},
 {name:'Bazar',time:48.85,pose:[9,19.85,11.75,25.58,5.09,2.88,2.11]},
 {name:'Taraweeh',time:89.73,pose:[-9,17,27,7.65,8.77,5.02,2.23]},
 {name:'Gift',time:55.791,focusTime:55.791,pose:[181,18.5,9.48,15.46,28.36,2.52,2.11]},
 {name:'Dishes',time:50.37,pose:[-9.4,32.45,3.37,24.997,5.594,3.038,2.55]},
 {name:'Jetty',time:65.21,focusTime:65.377,pose:[19.3,21.83,9.56,-12.15,-5.12,1.7,2.21]},
 {name:'Tilawat',time:28.37,pose:[148,24.7,11.84,-7.71,25.52,2.61,2.11]}
];
export const phaseForFilm=t=>t<17?1:t<23.82?2:t<26.86?3:t<29.83?11:t<37?0:t<40.5?4:t<44?5:t<49.625?6:t<51?9:t<53?6:t<56.5?8:t<59?0:t<74?10:t<76.5?0:t<77.75?5:t<79.08333333333333?6:t<80.25?4:t<86.5?0:7;

// The interactive and pre-rendered chapters share the same composition.
export function focusPose(i,phone){
 const c=chapters[i], v=c.pose.slice();
 if(phone&&i===9)return [-9.4,32.5,3.03,24.986,5.594,3.02,2.84];
 if(phone&&i===6)return [7.4,21,9.78,25.579,4.813,2.81,2.52];
 if(phone){
  const ratio=[0,1,5,8,10,11].includes(i)?.86:.78;
  v[2]*=ratio;
  v[6]/=ratio;
  v[1]=Math.max(v[1],22);
  v[5]-=v[2]*(i===3?.006:.022);
 }
 return v;
}
