/******************************************************************************
 qForm JSAPI: Math Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/

function _listSum(v, _d){
	var d = _param(_d, ","), a = v.toArray(d), x = 0;
	for( var i=0; i < a.length; i++ ) x += parseFloat(a[i].trim());
	return x;
}

