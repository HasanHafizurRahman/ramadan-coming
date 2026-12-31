#pragma once
// On the family runner the dates come from the same bowl as at the bazar.
// Keep one space open for the cup the boy sets down.
void iftarSetting(V base,int seed,bool glass){
 using namespace table;
 V p=base-Z*.025;
 bool fine=base.x>-11.5&&base.x< -8.;
 int j=seed+270; F a=j*2.397f;
 dish(p,.224,.068,true,fine);
 chola(p+xy(a)*.066+Z*.064,.094,j,false);
 V side=xy(a+PI);
 dateFruit(p+xy(a+1.79)*.142+Z*.089,.883,a+.373,j,fine);
 if(fine||j%3==0)jilapi(p+side*.091+Z*.08,.762,a+.84,j,fine);
 else dateFruit(p+side*.09+Z*.075,1.12,a+1.65,j+1,false);
 piyaju(p+xy(a-1.54)*.117+Z*.091,.071,j,false);
 if(fine)dateFruit(p+xy(a+1.824)*.071+Z*.11,.812,a+.369,j+1,true);
 if(fine){
   // Fresh lime wedges, with a pale pith line and a few snipped coriander leaves.
   V o=p+xy(a-.77)*.157+Z*.073;
   V u=xy(a+.801);V v=xy(a-.77);
   auto arc=[&](int i,F r){return o+r*(u*cosf(i*PI/8)+(v*.46+Z*.888)*sinf(i*PI/8));};
   for(int i=0;i<8;i++){
    tri(o,arc(i,.036),arc(i+1,.036),M(.612,.659,.139,LEMON));
    quad(arc(i,.036),arc(i,.041),arc(i+1,.041),arc(i+1,.036),milk);
    quad(arc(i,.041),arc(i,.047),arc(i+1,.047),arc(i+1,.041),herb);
   }
   coriander(p+xy(a)*.058+Z*.123,.979,j);
 }
 if(glass)sherbet(p+X*.305,j,false);
}
