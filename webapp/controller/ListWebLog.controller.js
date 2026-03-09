sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("com.cuerp.ui5tutorial.controller.ListWebLog", {
        loginToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MjYsInVzZXJuYW1lIjoiUGFpIiwicGFzc3dvcmQiOiIkMmIkMTAkZ1hRVUVQWFJVRWlMS2EvQ0ZQWmlkdVh5bnJ6cXRZY1lFTURMYUMuZmFQekdKZVVzZG1GVi4iLCJmaXJzdF9uYW1lIjoic2lyaSIsImxhc3RfbmFtZSI6IlNpbTIiLCJpc19hY3RpdmUiOnRydWUsInJvbGUiOiJhZG1pbiIsImNyZWF0ZWRBdCI6IjIwMjYtMDItMjNUMDI6MjU6MDYuMTcyWiIsInVwZGF0ZWRBdCI6IjIwMjYtMDItMjNUMDI6MjU6MDYuMTcyWiIsImlhdCI6MTc3MzAyNDM1MiwiZXhwIjoxNzczMTEwNzUyfQ.74sK6cEayHIkG2GtXXxSZp8TEB807846uHxYcNh5uPU",
        onInit() {
            this.initModel();
            this.oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            this.oRouter.getTarget("TargetListWebLog").attachDisplay(jQuery.proxy(this.handleRouteMatched, this));
            this.getView().setBusyIndicatorDelay(0);
        },
        handleRouteMatched: function(oEvent) {
            this.onSearch();
            
        },
        onSearch() {              

            this.getView().setBusy(true);
            var param = jQuery.param( this.mScarData.getProperty("/filterBar") );

            this.getWebLogHeader(param).then(function(result) {    

                for(var o of result.payload) { // convert log_date string to Date object
                    o.log_date = new Date(o.log_date);
                }           

                this.mScarData.setProperty("/webLogHeaders", result.payload);
            }.bind(this))
            .catch(function(err) {
                console.error(err);
                this.mScarData.setProperty("/webLogHeaders", []);                 
            }.bind(this))
            .finally(function() {
                this.getView().setBusy(false);
            }.bind(this));
        },
        onCreateWebLog: function(pEvt) {
            var sRouteName = "RouteDetailWebLog";
            this.oRouter.navTo(sRouteName, {
                mode: "create",
                id : null
            });
        },
        onSelectionChangeWebLogTable: function(oEvent) {
            var oSelectedItemPath = oEvent.getParameter("listItem").getBindingContextPath();            
            var oSelectedWebLog = this.mScarData.getProperty(oSelectedItemPath);
            var sRouteName = "RouteDetailWebLog";
            this.oRouter.navTo(sRouteName, {
                mode: "edit",
                id : oSelectedWebLog.id
            });
        },

        onLiveChange: function(pEvt) {
            var searchText = this.mScarData.getProperty("/searchText");
            console.log("Live Change: " + searchText);
            var oWebLogTable = this.byId("idWebLogTable");
            var aFilter = [];
            if (searchText) {
                aFilter.push(
                    new sap.ui.model.Filter({
                        filters: [
                            new sap.ui.model.Filter("log_title", sap.ui.model.FilterOperator.Contains, searchText),
                            new sap.ui.model.Filter("log_detail", sap.ui.model.FilterOperator.Contains, searchText)
                        ],
                        and: false
                }));
            }
            var oBinding = oWebLogTable.getBinding("items");
            oBinding.filter(aFilter);

        },

        getWebLogHeader: function(urlParam = '') {
            const url = `http://localhost:3000/web-log?${urlParam}`;
            return new Promise(function(resolve, reject) {

                $.ajax({
                url: url,
                type: "GET",
                headers: {
                    "Authorization": "Bearer " + this.loginToken
                },
                success: function(data) {
                    resolve(data);                    
                    console.log(data)                    
                }.bind(this),
                error: function(err) {
                    reject(err);
                    console.error(err);                                       
                }.bind(this),
            });

            }.bind(this));
        },

        initModel: function() {
            this.mScarData = new sap.ui.model.json.JSONModel({
                filterBar : {
                    log_title: "",
                    log_status: "",
                },
                webLogHeaders : [],
                searchText: "",
            });
            this.getView().setModel(this.mScarData, "scarData");
        }
    });
});