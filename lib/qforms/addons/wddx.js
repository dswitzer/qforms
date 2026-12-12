/******************************************************************************
 qForm JSAPI: WDDX Mod Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/

/******************************************************************************
 Required Functions
******************************************************************************/
function __serializeStruct(o){
	// open packet
	var a = ["<wddxPacket version='1.0'><header/><data><struct>"];
	for( var k in o ) a[a.length] = "<var name='" + k.toLowerCase() + "'><string>" + __wddxValue(o[k]) + "</string></var>";
	// close packet
	a[a.length] = "</struct></data></wddxPacket>";
	return a.join("");
}


function __wddxValue(s){
	var a = [];
	for( var i=0; i < s.length; ++i) a[a.length] = _encoding.table[s.charAt(i)];
	return a.join("");
}

function _wddx_Encoding(){
	// Encoding table for strings (CDATA) | numbers to characters table
	var et = [], n2c = [];

	for( var i=0; i < 256; ++i ){
		// build a character from octal code
		var d1 = Math.floor(i/64), d2 = Math.floor((i%64)/8), d3 = i%8;
 		var c = eval("\"\\" + d1.toString(10) + d2.toString(10) + d3.toString(10) + "\"");

		// modify character-code conversion tables
		n2c[i] = c;

		// modify encoding table
		if( i < 32 && i != 9 && i != 10 && i != 13 ){
			// control characters that are not tabs, newlines, and carriage returns
			// create a two-character hex code representation
			var hex = i.toString(16);
			if( hex.length == 1 ) hex = "0" + hex;

			et[n2c[i]] = "<char code='" + hex + "'/>";

		} else if( i < 128 ){
			// low characters that are not special control characters
			et[n2c[i]] = n2c[i];
		} else {
			// high characters
			et[n2c[i]] = "&#x" + i.toString(16) + ";";
		}
	}

	// special escapes for CDATA encoding
	et["<"] = "&lt;";
	et[">"] = "&gt;";
	et["&"] = "&amp;";
	
	this.table = et;
}
_encoding = new _wddx_Encoding();


/******************************************************************************
 qForm Methods
******************************************************************************/
_q.prototype.serialize = function (_e){
	// if you need to reset the default values of the fields
	var e = (!!_e) ? _e.removeSpaces() : "";
	var o = {}, s = qFormAPI.getFields();
	// loop through form elements
	for( var k in s ){
		if( e.listItemExists(k) ) o[key] = s[key]; 
	}
	// create & return the serialized object
	return __serializeStruct(o);
}

// define qForm serialize(); prototype
qForm.prototype.serialize = function (_e){
	// if you need to reset the default values of the fields
	var e = (!!_e) ? _e.removeSpaces() : "";
	var o = {};
	// loop through form elements
	for( var j=0; j < this._fields.length; j++ ){
		if( e.listItemExists(this._fields[j]) ) o[this._fields[j]] = this[this._fields[j]].getValue(); 
	}
	// create & return the serialized object
	return __serializeStruct(o);
}

