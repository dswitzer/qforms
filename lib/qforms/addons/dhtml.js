/******************************************************************************
 qForm JSAPI: DHTML Extensions Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/

function _qda(){
	this.supported = (!!document.all || !!document.getElementById);
	this.enabled = (this.supported);
	this.bullet = "&gt;";
	this.showMsgHints = true;
	this.showValidationMsg = true;
	this.bulletColor = null;
	this.textColor = null;
}
oQDHTML = new _qda();

_qda.prototype.isEnabled = function (s){
	return (this.enabled && this.supported);
}

_qda.prototype.disableValidationMsg = function (b){
	this.showValidationMsg = !b;
	if( !this.showValidationMsg ) qFormAPI.dhtmlClearMessages();
	return this.showValidationMsg;
}

_qda.prototype.disableHints = function (b){
	this.showMsgHints = true;
	if( b == false ) return true;
	var o = qFormAPI.objects, f;
	for( var k in o ){
		f = o[k]._fields;
		for( var i=0; i < f.length; i++ ){
			o[k][f[i]].dhtmlSetHint(null);
		}
	}
	this.showMsgHints = false;
}

_qda.prototype.getElementById = function (i){
	var o;
	if( document.getElementById ) o = document.getElementById(i);
	else if( document.all ) o = document.all[i];

	if( !!o ) return o;
	else return {};
}

_qda.prototype.write = function (i, s){
	var o = this.getElementById(i);
	o.innerHTML = s;
}

_qda.prototype.show = function (i){
	var o = this.getElementById(i);
	if( !!o.style ) o.style.display = "";
}

_qda.prototype.hide = function (i){
	var o = this.getElementById(i);
	if( !!o.style ) o.style.display = "none";
}

_qda.prototype.getColor = function (){
	var s = this.textColor;
	if( s == null ) s = qFormAPI.errorColor;
	if( s == null ) s = qFormAPI.styles.field.backgroundColor;
	if( typeof s == "undefined" ) s = "red";
	
	return s;
}

_q.prototype.dhtmlClearMessages = function (){
	// check to see if DHTML setting is on and browser supports the code
	if( !oQDHTML.isEnabled() ) return false;
	oQDHTML.write("qfe_ErrorMessages", "");
	oQDHTML.hide("qfe_ErrorMessages");
	return true;
}

_q.prototype.dhtmlSetMessages = function (s){
	// check to see if DHTML setting is on and browser supports the code
	if( !oQDHTML.isEnabled() || !oQDHTML.showValidationMsg ) return false;
	oQDHTML.write("qfe_ErrorMessages", s);
	oQDHTML.show("qfe_ErrorMessages");
	return true;
}

Field.prototype.dhtmlShowBullet = function (b){
	// check to see if DHTML setting is on and browser supports the code
	if( !oQDHTML.isEnabled() ) return false;
	oQDHTML.write("qfb_" + this.name, ((b) ? oQDHTML.bullet : "&nbsp;"));
	if( !b ) oQDHTML.write("qfh_" + this.name, "&nbsp;");

	return true;
}

Field.prototype.dhtmlSetHint = function (s){
	// check to see if DHTML setting is on and browser supports the code
	if( !oQDHTML.isEnabled() && !oQDHTML.showMsgHints ) return false;

	oQDHTML.write("qfh_" + this.name, ((s == null || s.length == 0) ? "" : s));

	return true;
}

qForm.prototype.onReset = function (){
	// if no errors, then clear form
	qFormAPI.dhtmlClearMessages();
}

// make a copy of the original displayError method--use this for non-DHTML browsers
_q.prototype.displayErrorOrig = new Function("e", "_b", _fnToString(qFormAPI.displayError));

// new DHTML method
_q.prototype.displayError = function(e, t, _b){
	// if not enabled, invoke the original method
	if( !oQDHTML.isEnabled() ) return this.displayErrorOrig.apply(this, arguments);
	var h = [];
	if( t.indexOf("validate") > -1 ){
		var a = t.split(":");
		var e = (a.length == 1) ? this.getErrors() : this.objects[a[1]].getErrors();
		h[h.length] = "<span style=\"color:" + oQDHTML.getColor() + "; font-weight:bold;\">" + this.getMessage("core.validation:150", "") + "</span>";
		for( var i=0; i < e.length; i++ ){
			h[h.length] = "&#149; " + e[i][2];
			if( oQDHTML.showMsgHints ) this.objects[e[i][0]][e[i][1]].onCheckForErrors(true, [e[i][2]]);
		}
		this.dhtmlSetMessages("<p>" + h.join("<br />\n") + "</p>");
		return false;
	}
	return true;
}

// attach onValidate event
_q.prototype.onValidate = qForm.prototype.onValidate = function (b){
	// if no errors, then clear form
	if( b ) qFormAPI.dhtmlClearMessages();
}

// attach onCSSChange event
Field.prototype.onCSSChange = function (bOn){
	this.dhtmlShowBullet(bOn);
	return true;
}

// attach onCheckForErrors event
Field.prototype.onCheckForErrors = function (bError, aMsgs){
	this.dhtmlSetHint((bError) ? aMsgs[aMsgs.length-1] : null);
	return true;
}

