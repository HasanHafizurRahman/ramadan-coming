out vec3 worldPos;
void main(){
 int i=gl_VertexID%3;
 vec2 s=gl_VertexID<3?(i==0?vec2(0,0):i==1?vec2(1,0):vec2(1,1)):(i==0?vec2(1,1):i==1?vec2(0,1):vec2(0,0));
 worldPos=vec3(vec2(-35.997,-23.997)+s*vec2(71.994,61.98),0.);
 gl_Position=project3(worldPos);
}
