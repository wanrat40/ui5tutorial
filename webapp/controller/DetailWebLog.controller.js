sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox"
], (Controller) => {
    "use strict";

    return Controller.extend("com.cuerp.ui5tutorial.controller.DetailWebLog", {
        loginToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MjYsInVzZXJuYW1lIjoiUGFpIiwicGFzc3dvcmQiOiIkMmIkMTAkZ1hRVUVQWFJVRWlMS2EvQ0ZQWmlkdVh5bnJ6cXRZY1lFTURMYUMuZmFQekdKZVVzZG1GVi4iLCJmaXJzdF9uYW1lIjoic2lyaSIsImxhc3RfbmFtZSI6IlNpbTIiLCJpc19hY3RpdmUiOnRydWUsInJvbGUiOiJhZG1pbiIsImNyZWF0ZWRBdCI6IjIwMjYtMDItMjNUMDI6MjU6MDYuMTcyWiIsInVwZGF0ZWRBdCI6IjIwMjYtMDItMjNUMDI6MjU6MDYuMTcyWiIsImlhdCI6MTc3MzAyNDM1MiwiZXhwIjoxNzczMTEwNzUyfQ.74sK6cEayHIkG2GtXXxSZp8TEB807846uHxYcNh5uPU",
        onInit() {
            this.initModel();
            this.oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            this.oRouter.getTarget("TargetDetailWebLog").attachDisplay(jQuery.proxy(this.handleRouteMatched, this));
            this.getView().setBusyIndicatorDelay(0);
        },
        handleRouteMatched: function(oEvent) {
            var oArgs = oEvent.getParameter("data");
            if(oArgs.mode === "edit") {                
                this.getView().setBusy(true);
                this.getWebLogHeaderById(oArgs.id).then(function(result) {    
                    var webLogHeader = result.payload;
                    this.mScarData.setProperty("/mode", "edit");
                    this.mScarData.setProperty("/id", webLogHeader.id);
                    this.mScarData.setProperty("/log_title", webLogHeader.log_title);
                    this.mScarData.setProperty("/log_detail", webLogHeader.log_detail);                    
                    this.mScarData.setProperty("/log_status", webLogHeader.log_status);
                }.bind(this))
                .catch(function(err) {
                    console.error(err);
                    sap.m.MessageBox.error("Failed to load web log details.");
                }.bind(this))
                .finally(function() {
                    this.getView().setBusy(false);
                }.bind(this));
            } else if(oArgs.mode === "create") {
                // reset model for create mode
                this.mScarData.setProperty("/mode", "create");
                this.mScarData.setProperty("/id", "");
                this.mScarData.setProperty("/log_title", "New Title");
                this.mScarData.setProperty("/log_detail", "details");
                this.mScarData.setProperty("/log_date", "");
                this.mScarData.setProperty("/log_status", "");
            } else{ 
                this.navBack();
            }  
            
        },
        
        initModel: function() {
            this.mScarData = new sap.ui.model.json.JSONModel({
                log_title: "New Title",
                log_detail: "details",
                log_date: "",
                log_status: ""
            });
            this.getView().setModel(this.mScarData, "scarData");
        },

        onPressCreateWebLog: function(pEvt) {
            sap.m.MessageBox.confirm("Are you sure you want to create a new web log?", {
                title: "Confirm Create",
                onClose: function(oAction) {
                    if (oAction === sap.m.MessageBox.Action.OK) {
                         var requestData = {
                            log_title: this.mScarData.getProperty("/log_title"),
                            log_detail: this.mScarData.getProperty("/log_detail"),                            
                        };
                        
                        if(!requestData.log_title) {
                            sap.m.MessageBox.error("Title is required.");
                            return;
                        }        
                        
                        var formData = new FormData();
                        formData.append('data',JSON.stringify(requestData));

                        this.getView().setBusy(true);
                        this.createWebLogHeader(formData).then(function(result) {
                            sap.m.MessageBox.success("Web log created successfully.",{
                                onClose: function() {
                                    this.navBack();
                                }.bind(this)
                            });                            
                        }.bind(this))
                        .catch(function(err) {
                            console.error(err);
                            sap.m.MessageBox.error(err.message);            
                            
                        }.bind(this))
                        .finally(function() {
                            this.getView().setBusy(false);
                        }.bind(this))
                    };
                }.bind(this)
            });      
            
           
        },
        
        onPressBack: function() {
            this.navBack();
        },
        navBack: function() {
            this.oRouter.navTo("RouteListWebLog", {}, true);
        },
        createWebLogHeader: function(requestData) {
            return new Promise(function(resolve, reject) {
                $.ajax({
                    url: "http://localhost:3000/web-log/create",
                    method: "POST",
                    data: requestData,
                    headers : {
                        "Authorization": "Bearer " + this.loginToken
                    },
                    processData: false,
                    contentType: false,
                    success: function(result) {
                        resolve(result);
                    }.bind(this),
                    error: function(err) {
                        reject(err);
                    }.bind(this)
                });
            });
        },

        getWebLogHeaderById: function(id) {
            const url = `http://localhost:3000/web-log/${id}`;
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
    });
});