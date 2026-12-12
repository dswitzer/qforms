/******************************************************************************
 qForm JSAPI: Validation Library

 Author: Dan G. Switzer, II
 Build:  200
******************************************************************************/
qFormAPI.include("functions"); // make sure the "Functions" library is loaded
qFormAPI.languagePack("validation"); // load the validation error messages

// define Field isNotNull(); prototype
_addValidator(
	"isNotNull",
	function (){
		// check for blank field
		if( this.value.length == 0 ) this.setError("isNotNull", this.description);
	}
	, true
);

// isEmail(); validation method
_addValidator(
	"isEmail",
	function (){
//		var r = new RegExp("^[a-zA-Z0-9._-]+@([a-zA-Z0-9.-]+.)+[a-zA-Z0-9.-]{2,5}$");
		var r = new RegExp("^([a-zA-Z0-9_\\-\\.]+)@((\\[[0-9]{1,3}\\.[0-9]{1,3}\\.[0-9]{1,3}\\.)|(([a-zA-Z0-9\\-]+\\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\\]?)$");
		if( !r.test(this.value) )	this.setError("isEmail", this.description);
	}
);

// isPassword(sField, iMinLength, iMaxLength); validation method
_addValidator(
	"isPassword",
	function (f, _m, _h){
		var m = _param(_m, 1, "number"), h = _param(_h, 255, "number");
		if( f != null && (this.value != this.qForm[f].getValue()) ) this.setError("isSame", this.description, this.qForm[f].description);
		// if there aren't an errors yet
		if( this.error.length == 0 ) if( (this.value.length < m) || (this.value.length > h) ) this.setError("isPassword", this.description, this.qForm[f].description, m, h);
	}
);

// isSame(sField); validation method
_addValidator(
	"isSame",
	function (f){
		if( this.value != this.qForm[f].getValue() ) this.setError("isSame", this.description, this.qForm[f].description);
	}
);

// isDifferent(sField); validation method
_addValidator(
	"isDifferent",
	function (f){
		if( this.value == this.qForm[f].getValue() ) this.setError("isDifferent", this.description, this.qForm[f].description);
	}
);

// isRange(iLow, iHigh); validation method
_addValidator(
	"isRange",
	function (_m, _h){
		var m = _param(_m, 0, "number"), h = _param(_h, 9999999, "number"), i = parseFloat(this.value);
		if( isNaN(i) ) i = 0;
		// check to make sure the number is within the valid range
		if( ( m > i ) || ( h < i ) ) this.setError("isRange", this.description, m, h);
	}
);

// isNumeric(); validation method
_addValidator(
	"isNumeric",
	function (){
		var i = parseFloat(this.value, 10);
		// make sure the user specified a numeric value
		if( isNaN(i) || (String(i) != this.value) ) this.setError("isNumeric", this.description);
	}
);

// isInt(); validation method
_addValidator(
	"isInteger",
	function (){
		var i = parseInt(this.value, 10);
		// make sure the user specified a numeric value
		if( isNaN(i) || (String(i) != this.value) ) this.setError("isNumeric", this.description);
	}
);

// isAlpha(); validation method
_addValidator(
	"isAlpha",
	function (){
		if( !_isLength(this.value, this.value.length, "alpha") ) this.setError("isAlpha", this.description);
	}
);

// isAlphaNumeric(); validation method
_addValidator(
	"isAlphaNumeric",
	function (){
		if( !_isLength(this.value, this.value.length, "alphanumeric") ) this.setError("isAlphaNumeric", this.description);
	}
);

// isDate(); validation method
_addValidator(
	"isDate",
	function (_m){
		var sMask = _param(arguments[0], "mm/dd/yyyy");
		var iMaskMonth = sMask.lastIndexOf("m") - sMask.indexOf("m") + 1;
		var iMaskDay = sMask.lastIndexOf("d") - sMask.indexOf("d") + 1;
		var iMaskYear = sMask.lastIndexOf("y") - sMask.indexOf("y") + 1;
		var sMonth, sDay, sYear;

		var strDate = this.value;

		// find the delimiter
		var delim = "", lstMask = "mdy";
		for( var i=0; i < sMask.length; i++ ){
			if (lstMask.indexOf(sMask.substring(i, i+1)) == -1){
				delim = sMask.substring(i, i+1);
				break;
			}
	  }
		aMask = sMask.split(delim);
		if( aMask.length == 3 ){
			dt = this.value.split(delim);
			if( dt.length != 3 ) this.setError("isDate.1", this.description);
			for( i=0; i < aMask.length; i++ ){
				if( aMask[i].indexOf("m") > -1 ) sMonth = dt[i];
				else if( aMask[i].indexOf("d") > -1 ) sDay = dt[i];
				else if( aMask[i].indexOf("y") > -1 ) sYear = dt[i];
			}
		} else if( mask.length == 1 ){
			sMonth = this.value.substring(sMask.indexOf("m")-1, sMask.lastIndexOf("m"));
			sDay = this.value.substring(sMask.indexOf("d")-1, sMask.lastIndexOf("d"));
			sYear = this.value.substring(sMask.indexOf("y")-1, sMask.lastIndexOf("y"));
		} else {
			this.setError("isDate.2", this.description);
		}

		if( !sMonth ) sMonth = "0";
		if( !sDay ) sDay = "0";
		if( !sYear ) sYear = "0";

		var iMonth = sMonth.toInt();
		var iDay = sDay.toInt();
		var iYear = sYear.toInt();

		if( isNaN(iMonth) || sMonth.length > iMaskMonth ) iMonth = 0;
		if( isNaN(iDay) || sDay.length > iMaskDay ) iDay = 0;
		if( isNaN(sYear) || sYear.length != iMaskYear ) sYear = null;

		var lst30dayMonths = "4,6,9,11";

		// if there are no other errors, check for input errors
		if( this.error.length == 0 ){
			if( sYear == null ){
				this.error = "An invalid year was provided for the " + this.description + " field. The year \n   should be a " + iMaskYear + " digit number.";
			} else if(  (iMonth < 1) || (iMonth > 12 ) ){
				this.error = "An invalid month was provided for " + this.description + " field.";
			} else {
				if( iYear < 100 ) var iYear = iYear + ((iYear > 20) ? 1900 : 2000);
				var iYear = (sYear.length == 4) ? parseInt(sYear, 10) : parseInt("20" + sYear, 10);
				if( lst30dayMonths.indexOf("," + iMonth + ",") > -1 ){
					if( (iDay < 1) || (iDay > 30 ) ) this.error = "An invalid day was provided for the " + this.description + " field.";
				} else if( iMonth == 2 ){
					if( (iDay < 1) || (iDay > 28 && !( (iDay == 29) && (iYear%4 == 0 ) ) ) ) this.error = "An invalid day was provided for the " + this.description + " field.";
				} else {
					if( (iDay < 1) || (iDay > 31 ) ) this.error = "An invalid day was provided for the " + this.description + " field.";
				}
			}
		}

	}
);

// isCreditCard(); validation method
_addValidator(
	"isCreditCard",
	function (){
		var v = _sic(this.value, "numeric").toString(), b = (v.length > 0);
		if( b ){
			// now check mod10
			var d = !(v.length % 2 == 1), c = 0, t;
			for( var i=0; i < v.length; i++ ){
				t = v.charAt(i).toInt();
				if( d ){
					t *= 2;
					c += (t % 10);
					if ((t / 10) >= 1.0) c++;
				} else {
					c += t;
				}
				d = !d;
			}
			if( (c % 10) != 0 ) this.setError("isCreditCard", this.description);
		} else {
			this.setError("isCreditCard", this.description);
		}
	}
);

// isPhoneNumber(iLength); validation method
_addValidator(
	"isPhoneNumber",
	function (_i){
		var i = _param(_i, 10, "number"), d = (this.description == this.name.toLowerCase()) ? "phone number" : this.description;
		// check to make sure the phone is the correct length
		if( !_isLength(this.value, i) ) this.setError("isPhoneNumber", d, i);
	}
);

// isLength(iLength, sType); validation method
_addValidator(
	"isLength",
	function (_i, _t){
		var i = _param(_i, 10, "number"), t = _param(_t, "numeric");
		// check to make sure the phone is the correct length
		if( !_isLength(this.value, i, t) ) this.setError("isLength", this.description, i, t);
	}
);

// isSSN(); validation method
_addValidator(
	"isSSN",
	function (){
		var d = (this.description == this.name.toLowerCase()) ? "social security" : this.description;
		// check to make sure the phone is the correct length
		if( !_isLength(this.value, 9) ) this.setError("isSSN", d);
	}
);

// isZipCode(); validation method
_addValidator(
	"isZipCode",
	function (){
		var d = (this.description == this.name.toLowerCase()) ? "zip code" : this.description, iZipLen = _sic(this.value).length;
		// check to make sure the zip code is the correct length
		if( iZipLen != 5 && iZipLen != 9 ) this.setError("isZipCode", d);
	}
);

// isFormat(sMask, sType); validation method
_addValidator(
	"isFormat",
	function (_m, _t){
		var m = _param(_m), t = _param(_t, "numeric").toLowerCase(), s = m.toLowerCase(), d, e;
		// define quick masks
		if( s == "ssn" ){
			m = "xxx-xx-xxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "social security number" : this.description;
			e = this.getError("isFormat.1", d, "9", m);

		} else if( (s == "phone") || (s == "phone1") ){
			m = "(xxx) xxx-xxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "phone number" : this.description;
			e = this.getError("isFormat.1", d, "10", m);

		} else if( s == "phone2" ){
			m = "xxx-xxx-xxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "phone number" : this.description;
			e = this.getError("isFormat.1", d, "10", m);

		} else if( s == "phone3" ){
			m = "xxx/xxx-xxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "phone number" : this.description;
			e = this.getError("isFormat.1", d, "10", m);

		} else if( s == "phone7" ){
			m = "xxx-xxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "phone number" : this.description;
			e = this.getError("isFormat.1", d, "7", m);

		} else if( s == "zip" ){
			if( _sic(this.value).length < 6 ) m = "xxxxx";
			else m = "xxxxx-xxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "zip code" : this.description;
			e = this.getError("isFormat.1", d, "5 or 9", m);

		} else if( s == "zip5" ){
			m = "xxxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "zip code" : this.description;
			e = this.getError("isFormat.1", d, "5", m);

		} else if( s == "zip9" ){
			m = "xxxxx-xxxx";
			t = "numeric";
			d = (this.description == this.name.toLowerCase()) ? "zip code" : this.description;
			e = this.getError("isFormat.1", d, "9", m);

		} else {
			d = this.description;
			e = this.getError("isFormat.2", d, m);
		}

		var s = _sic(this.value, t), z = _sic(m, "x").length;

		// check to make sure the string contains the correct number of characters
		if( s.length != z && this.value.length > 0){
			if( e.length == 0 ) e = this.getError("isFormat.3", d, z, m);
			this.error = e;

		// else re-format the string as defined by the mask
		} else if( s.length == z ){
			// find the position of all non "X" characters
			var o = {}, x = m.toLowerCase();
			// loop through the string an make sure each character is an alpha character
			for( var i=0; i < m.length; i++ ) if( x.charAt(i) != "x" ) o[i] = m.charAt(i);

			// put all the non-"X" characters back into the parsed string
			var c = 0, n = "", i = 0;
			for( var k in o ){
				k = k.toInt();
				if( k > c+1 ){
					n += s.substring(c, k-i) + o[k];
					c = k-i;
				} else {
					n += o[k];
				}
				i++;
			}
			if( i == 0 ) n = s;
			else n += s.substring(c);

			// set the value of the field to the new string--make sure not to perform the onBlur event
			this.setValue(n, true, false);
		}
	}
);

// isLengthGT(iLength); validation method
_addValidator(
	"isLengthGT",
	function (i){
		if( this.obj.value.length >= i.toInt()) this.setError("isLengthGT", this.description, i);
	}
);

// isLengthLT(iLength); validation method
_addValidator(
	"isLengthLT",
	function (i){
		if( this.obj.value.length <=  i.toInt()) this.setError("isLengthLT", this.description, i);
	}
);

