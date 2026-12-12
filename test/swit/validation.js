// validation extensions to the QForms validation library

// override the qForms API cleanup function to better
// cleanup memory, specifically for Netscape 4.x
function _custom_unload(){
    for(obj in this.objects) {
        var form = qFormAPI.objects[obj];

        form._queue = new Object();
        form._queue.errors = new Array();
        form._queue.validation = new Array();

        for (var i = 0; i < form._fields.length; i++) {
            var field = form[form._fields[i]];
            field._queue = new Object();
            field._queue.dependencies = new Array();
            field._queue.validation = new Array();
        }

        form._fields = new Array();
        form._pointers = new Object();

        form.reset();
    }

    this.objects = new Object();
    this.containers = new Object();
    this.validators = new Array();
    this.jsver = new Object();

    return true;
}
_a.prototype.unload=_custom_unload;

// Removes all validation for a Field. This function extends the qForms "Field"
// object API.
function _f_removeValidation() {
    // remove validation for this Field from the qForm validation queue which
    // contains validation for all Fields in the qForm. the qForm validation
    // queue contains arrays which contain two items each; the first is the name
    // of the Field and the second is a validation function.
    var qFormValidationQueue = this.qForm._queue.validation;
    var newValidationQueue = new Array(qFormValidationQueue.length);
    var insertIndex = 0;
    for (var i = 0; i < qFormValidationQueue.length; i++) {
        if (qFormValidationQueue[i][0] != this.name)
            newValidationQueue[insertIndex++] = qFormValidationQueue[i];
    }
    newValidationQueue.length = insertIndex;
    this.qForm._queue.validation = newValidationQueue;

    // make the validation queue for this Field empty
    this._queue.validation.length = 0;
}
Field.prototype.removeValidation=_f_removeValidation;

// define Field isSame()
function _Field_isSame(field) {
    this.trim();
    this.qForm[field].trim();
    if (!this.compare(field)) {
        this.error = "The " + this.description + " and " + this.qForm[field].description + " must be the same.";
    }
}
_addValidator("isSame", _Field_isSame);

// define Field isAbaNumber
function _Field_isAbaNumber() {
	if( this.value.length == 0 )
		return;
		
    this.trim();
    if (!_isLength(this.value, 9, "numeric")) {
        this.error = "Invalid " + this.description + ". ABA Transit Routing Numbers are 9-digit numbers.";
    } else {
        // Run through each digit and calculate the total.
        var n = 0;
        for (i = 0; i < this.value.length; i += 3) {
            n += parseInt(this.value.charAt(i), 10) * 3
              +  parseInt(this.value.charAt(i + 1), 10) * 7
              +  parseInt(this.value.charAt(i + 2), 10);
        }

        // If the resulting sum is an even multiple of ten.
        // the aba routing number is good.
        if (n % 10 != 0) {
            this.error = "The " + this.description + " is not a valid ABA Transit Routing Number.";
        }
    }
}
_addValidator("isAbaNumber", _Field_isAbaNumber);

// define Field isMerchantNumber

function _Field_isMerchantNumber() {
	if( this.value.length == 0 )
		return;
		
    this.trim();
    if (!_isLength(this.value, 15, "numeric")) {
        this.error = "Invalid " + this.description + ". Merchant Numbers are 15-digit numbers.";
    } else {
	// check the prefix for 60110
	if(!/^60110/.test(this.value)) {
		this.error = "Invalid "+this.description + ". Merchant Numbers must begin with 60110."; 
	} else {
         // Run through each digit and calculate the total.
         var n = 0;
         for (i = 5; i <= 13; i += 2) {
	    x =  parseInt(this.value.charAt(i), 10);
	    if(x<5) {
		n += x*2;
	    } else {
		n += (x-5)*2 + 1;
	    }
         }

         for (i = 6; i <= 14; i += 2) {
	    x =  parseInt(this.value.charAt(i), 10);
	    n += x;
         }


         // If the resulting sum is an even multiple of ten.
         // the aba routing number is good.
         if (n % 10 != 0) {
             this.error = "The " + this.description + " is not a valid Merchant Number.";
         }
	}
    }
}
_addValidator("isMerchantNumber", _Field_isMerchantNumber);

// define Field isCMNumber

function _Field_isCMNumber() {
	if( this.value.length == 0 )
		return;
		
    this.trim();
    if (!_isLength(this.value, 16, "numeric")) {
        this.error = "Invalid " + this.description + ". Cardmember Numbers are 16-digit numbers.";
    } else {
	// check the prefix for 60110
	if(!/^6011/.test(this.value)) {
		this.error = "Invalid "+this.description + ". Cardmember Numbers must begin with 6011."; 
	} else {
         // Run through each digit and calculate the total.
         var n = 0;
         for (i = 1; i <= 15; i += 2) {
	    x =  parseInt(this.value.charAt(i), 10);
	    n += x;
         }

         for (i = 0; i <= 14; i += 2) {
	    x =  parseInt(this.value.charAt(i), 10);
	    if(x<5) {
		n += x*2;
	    } else {
		n += (x-5)*2 + 1;
	    }
         }


         // If the resulting sum is an even multiple of ten.
         // the aba routing number is good.
         if (n % 10 != 0) {
             this.error = "The " + this.description + " is not a valid Cardmember Number.";
         }
	}
    }
}
_addValidator("isCMNumber", _Field_isMerchantNumber);



// called to determine if the given value is a decimal number or not.
// return true if it is, false if not.
function _isDecimal(value) {
    this.trim();
    if (value.indexOf(".") != value.lastIndexOf(".")) {
        return false;
    } else {
        var index = value.indexOf(".");
        if (index == -1) {
            if (!_isLength(value, value.length, "numeric")) {
                return false;
            }
        } else {
            var leftSide = value.substring(0, index);
            var rightSide = value.substring(index+1, value.length);
            if (!_isLength(leftSide, leftSide.length, "numeric") || !_isLength(rightSide, rightSide.length, "numeric")) {
                return false;
            }
        }
    }

    return true;
}

// define Field isDecimalNumber
function _Field_isDecimalNumber() {
	if( this.value.length == 0 )
		return;

    this.trim();
    if (!_isDecimal(this.value)) {
        this.error = "Invalid " + this.description +". This value must be a decimal number.";
    }
}
_addValidator("isDecimalNumber", _Field_isDecimalNumber);


// define Field isDecimalRange
function _Field_isDecimalRange(low, high) {
    this.trim();
    if (!_isDecimal(this.value)) {
        this.error = "Invalid " + this.description +". This value must be a decimal number.";
    } else {
        var value = parseFloat(this.value);
        if ((low > value) || (high < value)) {
            this.error = "Invalid " + this.description +". This value must be between " + low + " and " + high + ".";
        }
    }
}
_addValidator("isDecimalRange", _Field_isDecimalRange);


// define Field isSelectionToTextfieldValueBindingSatisfied
// This function enforces a selection-to-value binding between a drop-down
// widget and a textfield. If the specified item in the drop-down is selected,
// then the specified value is required to appear in the textfield.
// @param selectionFieldName name of form field which is the selection widget
//                           (option form element). the selected item of this
//                           widget will be inspected to determine whether the
//                           textfield value binding is satisified
// @param boundSelectedItemValue value which if the selection equals this value,
//                               then enforce the requirement that the textfield
//                               contain the specified required value
// @param requiredTextfieldValue value that this field must contain if the
//                               selected item matches the
//                               boundSelectedItemValue
//                           
function _Field_isSelectionToTextfieldValueBindingSatisfied(selectionFieldName, boundSelectedItemValue, requiredTextfieldValue) {
    this.trim();
    var selectionField = eval("this.qForm." + selectionFieldName);
    var selectionWidget = selectionField.obj;
    var selectedItem = selectionWidget.options[selectionWidget.selectedIndex];
    if (selectedItem.value != boundSelectedItemValue) return;
    if (this.value == requiredTextfieldValue) return;
    this.error = "Invalid " + this.description +". This value must be '" +
                 requiredTextfieldValue + "' when the " +
                 selectionField.description + " selection is '" +
                 selectedItem.text + "'.";
}
_addValidator("isSelectionToTextfieldValueBindingSatisfied", _Field_isSelectionToTextfieldValueBindingSatisfied);


// just like _Field_isLength except enforces the "type" strictly. any characters
// that are not in the specified "type" set of characters make the field
// invalid. as an example, the _Field_isLength function would consider the field
// value "x123" to be valid when validated as validateLength("3", "numeric")
// even though it contains the letter 'x' at the beginning. this implementation
// would consider the field invalid. 
function _Field_isExactLength(len, type) {
	if(	this.value.length == 0 )
		return;
		
    this.trim();
    var len = parseInt(_param(arguments[0], 10));
    var type =_param(arguments[1], "numeric");
    if ((this.value.length != len) ||
        (!_isLength(this.value, this.value.length, type))) {
        this.error = "The " + this.description + " field must contain " + len +
                     " " + type + " characters.";
    }
}
_addValidator("isExactLength", _Field_isExactLength);


// called to determine if a given date is valid. 
// the month, day, and year should be numerical values.
// For months, the valid range is 1 - 12.  For days,
// 1 - 31.  For years, a 4 digit year.  This method
// returns true if the date is valid, false if not.
function _isValidDate(month, day, year) {

    var thirtyDayMonths = ",4,6,9,11,";

    if (year == null) {
        return false;
    } else if ((month < 1) || (month > 12)) {
        return false;
    } else{
        if (thirtyDayMonths.indexOf("," + month + ",") > -1) {
            if ((day < 1) || (day > 30)) {
                return false;
            }
        } else if (month == 2) {
            if ((day == 29) && (year % 4 != 0)) {
                return false;
            } else if ((day == 29) && (year % 4 == 0)) {
                if ((year % 400) != 0 && (year % 100 == 0)) {
                    return false;
                }
            } else if ((day < 1) || (day > 28)) {
                return false;
            }
        } else if ((day < 1) || (day > 31)) {
            return false;
        }
    }

    return true;
}

// called to determine whether the first date occurs after the second
// date.  This function returns true if it does, false if not.
// For months, the valid range is 1 - 12.  For days,
// 1 - 31.  For years, a 4 digit year.
function _isDateAfterDate(month1, day1, year1, month2, day2, year2) {
    var date1 = new Date(parseInt(year1), parseInt(month1) - 1, parseInt(day1));
    var date2 = new Date(parseInt(year2), parseInt(month2) - 1, parseInt(day2));

    return (date1.valueOf() > date2.valueOf());
}

// validates that the value is a float between low and high (exclusive)
// or equal to any of the exceptions
function _isRangeWithExceptions(low, high, exceptions) {
	var reDecimal = /^\d*\.?\d*$/;
	if (!reDecimal.test(this.value)) {
		this.error = this.description + " must contain a valid number";
		return;
	}
	
	var fValue = parseFloat(this.value);
	if ((exceptions == null) || (exceptions == undefined))
		exceptions = "";
		
	if ((fValue > low) && (fValue < high)) {
		return;
	} else {
		var exceptionString = "";
		var exceptionArray = exceptions.split(",");
		for (var i=0; i<exceptionArray.length; i++) {
			if (parseFloat(exceptionArray[i]) == fValue)
				return;
			exceptionString += (i>0?",":"") + exceptionArray[i];
		}
		this.error = this.description + " must be between " + low + " and " + high + (exceptions.length > 0?" or equal to any one of the following: " + exceptionString:"");
	}		
}
_addValidator("isRangeWithExceptions", _isRangeWithExceptions);

/**
 * Runs through a list of validations defined on the element.
 * The difference between this method and validateExp method is
 * that you can define multiple instances of this on a single field
 */
function _isQueuedExp() {
	if (this.obj.exQueue == undefined)
		return;
	for (var i=0; i<this.obj.exQueue.length; i++) {
		if (eval(this.obj.exQueue[i])) {
			this.error = this.obj.msgQueue[i];
			break;
		}
	}
}

_addValidator("isQueuedExp", _isQueuedExp);