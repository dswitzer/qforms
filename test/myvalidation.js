function __isPositiveInt(){
  if( parseInt(this.value) < 1 ){
    this.error = "The " + this.description + " field must contain an integer greater then zero.";
  }
}
_addValidator("isPositiveInt", __isPositiveInt);

function _isEitherOr(field){
	if( this.getValue().length == 0 && this.qForm[field].getValue().length == 0 ){
		this.error = "Either the " + this.description + " field or the " + this.qForm[field].description + " field must have a value.";
	}
}
_addValidator("isEitherOr", _isEitherOr);
