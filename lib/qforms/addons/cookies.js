/******************************************************************************
 qForm JSAPI: Cookie Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/
// initialize workspace variables
var _c_dToday = new Date(), _c_iExpiresIn = 90, _c_strName = self.location.pathname;

/******************************************************************************
 Required Functions
******************************************************************************/
// retrieve a cookie from the browser
function _getCookie(n){
	var i = document.cookie.indexOf(n + "="), x = i + n.length + 1;
	if( (i == -1) || (!i && (n == document.cookie.substring(0)) ) ) return null;
	var e = document.cookie.indexOf(";", x);
	if( e == -1 ) e = document.cookie.length;
	return unescape(document.cookie.substring(x, e));
}

// set a cookie to the browser
function _setCookie(n, v, e, p, d, s){
	document.cookie = n + "=" + escape(v) + 
	( (e) ? ";expires=" + e.toGMTString() : "") +
	( (p) ? ";path=" + p : "") + 
	( (d) ? ";domain=" + d : "") +
	( (s) ? ";secure" : "");
}

function _deleteCookie(n, p, d){
	if (_getCookie(n)) document.cookie = n + "=" +
		( (p) ? ";path=" + p : "") +
		( (d) ? ";domain=" + d : "") +
 		";expires=Thu, 01-Jan-1970 00:00:01 GMT";
}

function _createCookiePackage(o){
	var c = "";
	for( var k in o ){
		if( c.length > 0 ) c += "&";
		c += k + ":" + escape(o[k]); 
	}
	return c;
}

function _readCookiePackage(p){
	var o = {};
	// break the package into key/value pairs
	var a = p.split("&");
	// loop through the array and seperate the key/value pairs
	for( var i=0; i < a.length; i++ ) a[i] = a[i].split(":");
	// convert the values into a structure
	for( var i=0; i < a.length; i++ ) o[a[i][0]] = unescape(a[i][1]);
	// return the structure
	return o;
}

/******************************************************************************
 qForm Methods
******************************************************************************/
// define qForm loadFields(); prototype
qForm.prototype.loadFields = function (){
	var s = _getCookie("qForm_" + this.$name + "_" + _c_strName);
	// there is no form saved
	if( s == null ) return false;

	this.setFields(_readCookiePackage(s), null, true);
}

// define qForm saveFields(); prototype
qForm.prototype.saveFields = function (){
	var e = new Date(_c_dToday.getTime() + (_c_iExpiresIn * 86400000));
	var s = _createCookiePackage(this.getFields());
	_setCookie("qForm_" + this.$name + "_" + _c_strName, s, e);
}

// define qForm saveOnSubmit(); prototype
qForm.prototype.saveOnSubmit = function (){
	// grab the current onSubmit() method and append the saveFields() method to it
	this.onSubmit = new Function(_fnToString(this.onSubmit, "this.saveFields();"));
}
