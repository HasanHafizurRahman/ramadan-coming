// A second cook on the landward side of the stove. The cast iron pot stays on
// its stove. Its rolled lid has a charcoal knob for the right hand to grasp.
void kitchen(){
 tag(140);
 figure({-6.012,24.347,2.019},.927,1.008,2,0);
 joint(15);
 V p{-5.67,24.89,2.866};
 Sculpt b(p);
 b.vessel(O,{{.002,.003},{.012,.313},{.004,.339},{.025,.345},{.036,.32},
   {.052,.256},{.079,.185},{.091,.13},{.096,.079},{.093,.001}},
   M(.43,.398,.342,METAL),36);
 table::band(p+Z*.029,.327,.009,table::silver,40);
 table::band(p+Z*.086,.144,.006,table::silver,32);
 b.vessel(O,{{.092,.054},{.101,.05},{.124,.038},{.139,.056},{.167,.064},{.18,.051},{.183,.001}},ebony,18);
 joint(0);tag(0);
}
