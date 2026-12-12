// define the maximum length of any single string
function _f_isMaxStringLen(l){
	var iMaxLen = _param(arguments[0], 255, "number");   // default maximum length of any string

	var oRegEx = new RegExp("[^\\s]{" + iMaxLen + ",}", "g");

	if( oRegEx.test(this.value) ){
		this.error = "The " + this.description + " field contains a string that's longer than " + iMaxLen + " characters in length";
	}
}
_addValidator("isMaxStringLen", _f_isMaxStringLen);