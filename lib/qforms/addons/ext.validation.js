/******************************************************************************
 qForm JSAPI: Extended Validation Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/
// isState(); validation method
_addValidator(
	"isState",
	function (){
		// check to make sure the phone is the correct length
		if( _getState(this.value) == null ) this.error = this.setError("isState", this.description);
	}
);

function _getState(_a){
	var a = _param(_a).toLowerCase(), _s = {al:"Alabama", ak:"Alaska", as:"American Samoa", az:"Arizona", ar:"Arkansas", ca:"California", co:"Colorado", ct:"Connecticut", de:"Delaware", dc:"District of Columbia", fm:"Federal States of Micronesia", fl:"Florida", ga:"Georgia", gu:"Guam", hi:"Hawaii", id:"Idaho", il:"Illinois", "in":"Indiana", ia:"Iowa", ks:"Kansas", ky:"Kentucky", la:"Louisana", me:"Maine", mh:"Marshall Islands", md:"Maryland", ma:"Massachusetts", mi:"Michigan", mn:"Minnesota", ms:"Mississippi", mo:"Missouri", mt:"Montana", ne:"Nebraska", nv:"Nevada", nh:"New Hampshire",nj:"New Jersey", nm:"New Mexico", ny:"New York", nc:"North Carolina", nd:"North Dakota", mp:"Northern Mariana Islands", oh:"Ohio", ok:"Oklahoma", or:"Oregon", pw:"Palau", pa:"Pennsylvania", pr:"Puerto Rico", ri:"Rhode Island", sc:"South Carolina", sd:"South Dakota", tn:"Tennessee", tx:"Texas", ut:"Utah", vt:"Vermont", vi:"Virgin Islands", va:"Virginia", wa:"Washington", wv:"West Virginia", wi:"Wisconsin", wy:"Wyoming", aa:"Armed Forces Americas", ae:"Armed Forces Africa/Europe/Middle East", ap:"Armed Forces Pacific" };
	if( !_s[a] ) return null;
	else return _s[a];
}
