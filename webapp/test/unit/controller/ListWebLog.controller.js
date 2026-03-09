/*global QUnit*/

sap.ui.define([
	"com/cuerp/ui5tutorial/controller/ListWebLog.controller"
], function (Controller) {
	"use strict";

	QUnit.module("ListWebLog Controller");

	QUnit.test("I should test the ListWebLog controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
