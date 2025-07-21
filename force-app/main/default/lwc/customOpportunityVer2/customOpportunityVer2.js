import { LightningElement,wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getPicklistValues, getObjectInfo } from 'lightning/uiObjectInfoApi';
import OPPORTUNITY_OBJECT from '@salesforce/schema/Opportunity';
import STAGE_FIELD from '@salesforce/schema/Opportunity.StageName';
import getAccounts from '@salesforce/apex/FetchAllAccounts.getAccounts'
import getUnits from '@salesforce/apex/FetchAllUnits.getUnits'
import { NavigationMixin } from 'lightning/navigation';
import { createRecord } from 'lightning/uiRecordApi';


export default class CustomOpportunityVer2 extends NavigationMixin(LightningElement) {

    stageOptions = []; // all opportunity stages
    unitOptions = []; // all opportunity units
    accountOptions = []; //all opportunity accounts
    
    selectedStage;
    selectedUnit;
    selectedAccount;
    selectedLeaseStartDate;
    selectedLeaseEndDate
    SelectedOppName;

    isStepOne = true;
    isSplitStep = false;
    isMergeStep = false;
    

    flowInputs = [];
    firstSplitUnitId;

    @wire(getObjectInfo, { objectApiName: OPPORTUNITY_OBJECT }) //getting picklist values for opportunity stage
    objectInfo;

    @wire(getPicklistValues, {
        recordTypeId: '$objectInfo.data.defaultRecordTypeId',
        fieldApiName: STAGE_FIELD
    })
    wiredPicklist({ error, data }) {
        if (data) {
            this.stageOptions = data.values.map(item => ({
                label: item.label,
                value: item.value
            }));
        } else if (error) {
            console.error('Error fetching stage values:', error);
        }
    }
    
    @wire(getAccounts)
    wiredOpportunities({data,error})
    {
        if(data)
        {
            this.accountOptions = data.map(item =>({
                label : item.Name,
                value :item.Id
            }));
        }
        else
        {
            console.error('Error fetching account values:', error);
        }
        
    }

    @wire(getUnits)
    wiredUnits({data,error})
    {
        if(data)
        {
            this.unitOptions = data.map(item => (
                {
                    label : item.Name,
                    value : item.Id
                }
            ));
        }
        else
        {
            console.error('Error fetching Unit values:', error);
        }
    }

    handleFieldChanges(event)
    {
        const whichOne = event.target.dataset.id; // this to get that data-id property

        if(whichOne === 'oppNameInput')
        {
            this.SelectedOppName = event.target.value;
        }
        else if(whichOne === 'leaseStartDate')
        {
            this.selectedLeaseStartDate = event.target.value;
        }
        else if(whichOne === 'leaseEndDate')
        {
            this.selectedLeaseEndDate = event.target.value;
        }
        else if(whichOne === 'unitPicklist')
        {
            this.selectedUnit = event.target.value;
        }
        else if(whichOne === 'accountPicklist')
        {
            this.selectedAccount = event.target.value;
        }
        else if(whichOne === 'stagePicklist')
        {
            this.selectedStage = event.target.value;
        }
    }

    handleSave()
    {
        if(this.checkFields() == true)
        {
            this.createOpportunity(this.selectedUnit);
        }
    }

    handleMerge()
    {
        if(this.checkFields() == true)
        {
            this.isStepOne = false;
            this.isMergeStep = true;
        }
    }

    handleSplitFlowInputs()
    {
        this.flowInputs = [
                {
                    name:'selectedUnit',
                    type:'String',
                    value:this.selectedUnit
                }
            ];
    }

    checkFields()
    {
        if(this.selectedUnit == null || this.selectedLeaseStartDate == null || this.selectedLeaseEndDate == null ||
            this.selectedStage == null || this.SelectedOppName == null || this.selectedAccount == null)
            {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Missing Fields',
                    message: 'Please enter all fields',
                    variant: 'error'}));

                return false;
            }
            return true;
    }

    handleSplit()
    {
        if(this.checkFields() == true)
        {
            this.handleSplitFlowInputs();
            this.isStepOne = false;
            this.isSplitStep = true;
        }
    }

    createOpportunity(unitId){

        const fields = {
            Name: this.SelectedOppName,
            StageName: this.selectedStage,
            Lease_Start_Date__c: this.selectedLeaseStartDate,
            Lease_End_Date__c : this.selectedLeaseEndDate,
            AccountId: this.selectedAccount,
            CloseDate : this.selectedLeaseEndDate,
            Unit__c : unitId
        };

         const recordInput = {
            apiName: 'Opportunity',
            fields
        };

         createRecord(recordInput)
         .then(record =>{
             this.dispatchEvent(new ShowToastEvent({
                 title: 'Success',
                 message: 'Opportunity Created: '+record.id,
                 variant: 'success'
             }));

             setTimeout(() =>{
                console.log('My Data: '+JSON.stringify(record,null,2));
                this.navigateToCreatedOpportunity(record);
                this.createOpportunityTransaction(record,unitId);
             },2000);
         })
         .catch(error =>{
             this.dispatchEvent(new ShowToastEvent({
                 title: 'Error',
                 message: 'Error creating Opportunity: '+error,
                 variant:'error'
             }));
         }); 
        
    }

    createOpportunityTransaction(createdOpp,unitId)
    {
        console.log('Opportunity Transaction started');
        const fields = {
            Name : 'Transaction for '+createdOpp.fields.Name.value,
            Opportunity__c : createdOpp.id,
            Unit__c : unitId,
            Lease_Start_Date__c : createdOpp.fields.Lease_Start_Date__c.value,
            Lease_End_Date__c : createdOpp.fields.Lease_End_Date__c.value
        };

        const recordInput = {
            apiName : 'OpportunityUnitTransaction__c',
            fields
        }

        createRecord(recordInput)
        .then(record =>{
             this.dispatchEvent(new ShowToastEvent({
                 title: 'Success',
                 message: 'Opportunity Transaction Created: '+record.id,
                 variant: 'success'
             }));
        })
        .catch(error =>{
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: 'Error creating Opportunity Transaction: '+error,
                variant:'error'
            }));
        });
    }

    navigateToCreatedOpportunity(record){
        try
            {
                this[NavigationMixin.Navigate]({
                type: 'standard__recordPage',
                attributes: {
                    recordId: record.id,
                    objectApiName: 'Opportunity', // or 'YourObject__c'
                    actionName: 'view'
                }
            });
            }
            catch(error)
            {
                this.dispatchEvent(new ShowToastEvent({
                    title: 'Error',
                    message: 'Error navigating to first split unit: '+error,
                    variant: 'error'}))
            }
    }

    handleFlowChange(event)
    {
        if(event.detail.status == 'FINISHED')
        {
            const ouputVariables = event.detail.outputVariables;
            
            ouputVariables.forEach(item => {

                if(item.name == 'First_Split_UnitId')
                {
                    this.firstSplitUnitId = item.value;
                    this.dispatchEvent(new 
                        ShowToastEvent({
                        title: 'First Split Unit Created',
                        message: 'Split Unit ID: '+this.firstSplitUnitId.Id,
                        variant: 'success'}));
                        this.createOpportunity(this.firstSplitUnitId.Id);  
                }

                if(item.name == 'selected_Unit')
                {
                    this.firstSplitUnitId = item.value;
                    this.dispatchEvent(new 
                        ShowToastEvent({
                        title: 'First Split Unit Created',
                        message: 'Split Unit ID: '+this.firstSplitUnitId.Id,
                        variant: 'success'}));
                        this.createOpportunity(this.firstSplitUnitId.Id);
                }
            });

        }
    }


}