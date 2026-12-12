<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.0 Transitional//EN">

<HTML>
<HEAD>
	<TITLE>Multiple Fields Test</TITLE>
	<STYLE>
	<!--
		p,td,th,div,blockquote { font-family: Arial, Helvetica, sans-serif; font-size: 10pt}
		h3 { font-family: Arial, Helvetica, sans-serif; background-color: #FFFFFF; border-bottom: thin solid #a3a3a3; color: #000000; font-size: 12pt; text-align: left;}
		input,option,textarea { font-family: Arial, Helvetica, sans-serif; font-size: 8pt;}
	-->
	</STYLE>

<!--// load the qForm JavaScript API //-->
<SCRIPT SRC="../lib/qforms.js"></SCRIPT>
<SCRIPT SRC="../lib/wddx.js"></SCRIPT>

<SCRIPT LANGUAGE="JavaScript">
<!--//
// set the path to the qForms directory
qFormAPI.setLibraryPath("../lib/");
// this loads all the default libraries
qFormAPI.include("*");

function init(){
	oForm = new qForm("frmExample");
}
//-->
</SCRIPT>
</HEAD>


<BODY BGCOLOR="#ffffff" onLoad="init();">

<FORM NAME="frmExample" ACTION="output.cfm" METHOD="POST">

<P>Step 3</P>

<CFPARAM NAME="FORM.field1" DEFAULT="">
<INPUT TYPE="Hidden" NAME="field1" VALUE="<CFOUTPUT>#FORM.field1#</CFOUTPUT>">
<CFPARAM NAME="FORM.field2" DEFAULT="">
<INPUT TYPE="Hidden" NAME="field2" VALUE="<CFOUTPUT>#FORM.field2#</CFOUTPUT>">

<P>Text field:<BR>
<INPUT TYPE="Text" NAME="field3" VALUE=""><BR>
</P>

<INPUT TYPE="Submit" VALUE="Next &gt;">

</FORM>

</BODY>
</HTML>
