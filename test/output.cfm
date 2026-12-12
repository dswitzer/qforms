<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.0 Transitional//EN">

<HTML>
<HEAD>
	<TITLE>Untitled</TITLE>
</HEAD>

<BODY>

<CFIF structCount(FORM)>
	<cfdump var="#form#">
</CFIF>

<CFIF structCount(URL)>
	<cfdump var="#url#">
</CFIF>


</BODY>
</HTML>
