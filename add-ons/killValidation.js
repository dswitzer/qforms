Field.prototype.killValidation = function(){
	var q = this.qForm._queue.validation;
	// loop through validation queue, and remove references of
	for( var j=0; j < q.length; j++ ){
		if( q[j][0] == this.name ){
			q.splice(j,1);
			j--;
		}
	}
}
