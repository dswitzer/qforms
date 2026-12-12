/******************************************************************************
 Generic JS extensions
******************************************************************************/
function __xQ(){
	this.instances=0;
	this.objects = {};
}
xQAPI = new __xQ();

// queueing mechanism
function xQ(){
	// queued items
	this.items = [];
	// is queue async or sync
	this.async = false;
	// the timer id
	this.tId = null;
	// the time to recheck queue for items
	this.delay = 100;
	this.id = ++xQAPI.instances;
	xQAPI.objects[this.id] = this;
	this.pointer = "xQAPI.objects['" + this.id + "']";
}

xQ.prototype.add = function (s){
	this.items.unshift(new Function(s));
}

xQ.prototype.prepend = function (s){
	this.items.push(new Function(s));
}

xQ.prototype.exec = function (_i, _e, _k){
	var i = _param(_i, 0, "number"), e = _param(_e, this.items.length, "number"), k = _param(_k, false, "boolean"), r;
	i = this.items.length - i - 1;
	e = this.items.length - e - 1;

	if( this.async ){
		for( var j=i; j > e; j-- ) setTimeout(this.pointer + ".process(" + j + ", " + k + "," + (j == e+1) + ")", 1);
	}	else {
		for( var j=i; j > e; j-- ){
			r = this.items[j]();
			if( _t(r, "boolean") && !r ) break;
		}
		if( k ) this.clear(i, e);
		this.onProcessed();
	}

	if( _t(r, "boolean") ) return r;
	else return;
}

xQ.prototype.process = function (i, d, l){
	this.items[i]();
	if( d ) this.items.splice(i, i+1);
	if( !!l ) this.onProcessed();
}

xQ.prototype.flush = function (){
	this.exec(null, null, true);
}

xQ.prototype.onProcessed = function (){ return true; }

xQ.prototype.clear = function (_i, _e){
	if( this.items.length == 0 ) return false;
	var i = _param(_i, 0, "number"), e = _param(_e, this.items.length, "number");
	i = this.items.length - i - 1;
	e = this.items.length - e - 1;
	this.items.splice(i, e);
	return true;
}

xQ.prototype.start = function (){
	this.flush();
	this.tId = setTimeout(this.pointer + ".start()", this.delay);
}

xQ.prototype.end = function (){
	clearTimeout(this.tId);
}
