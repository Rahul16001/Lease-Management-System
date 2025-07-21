import { LightningElement, track, wire,api } from "lwc";
import { CloseActionScreenEvent } from 'lightning/actions';
import { ShowToastEvent } from "lightning/platformShowToastEvent";
import { createRecord, getRecord, updateRecord,deleteRecord } from "lightning/uiRecordApi";
import UNIT_OBJECT from "@salesforce/schema/Product2";
import OPPORTUNITY_OBJECT from "@salesforce/schema/Opportunity";
import UNIT_FIELD from "@salesforce/schema/Opportunity.Unit__c"; // Assuming there's a lookup field to Unit
import NAME_FIELD from "@salesforce/schema/Opportunity.Name";
import STAGE_FIELD from "@salesforce/schema/Opportunity.StageName";
import CLOSE_DATE_FIELD from "@salesforce/schema/Opportunity.CloseDate";
import getUnits from "@salesforce/apex/UnitController.getUnits"; // Apex method to fetch units
import getUnitSize from '@salesforce/apex/GetUnitSize.getUnitSize';


export default class customOpportunityModal extends LightningElement {
    @track isModalOpen = false;
    @track step = 1; // Step tracking
    @track opportunityId; // Stores created Opportunity ID
    @track unitOptions = []; // Stores Unit dropdown options
    @track selectedUnit = ""; // Stores selected Unit    
    @track unitName = "";
    @track userSelectedUnitSize;
    @track selectedUnitSizeVal;
    @track selectedUnitNumber;

    @track selectedUnitSize;

    get isStepOne() {
        return this.step === 1;
    }

    get isStepTwo() {
        return this.step === 2;
    }

    get modalTitle() {
        if(this.isStepOne) return "Create Opportunity";
        if(this.isStepTwo) return "Select Unit";
    }

    @wire(getUnitSize,{unitId: '$selectedUnit'})
    unitSize({data,error})
    {
        if(data)
        {
            this.selectedUnitSize = "Enter Unit Size you Want...Max is" + "("+data.Size_sq_ft__c+")";
            this.selectedUnitSizeVal = data.Size_sq_ft__c;
            this.unitName = data.Name;
            this.selectedUnitNumber = data.Unit_Number__c;
        }
        else
        {
            console.log('Some error has occurred in fetching unit details....'+error);
        }
    }

     handleUnitDelete()
     {
        deleteRecord(this.selectedUnit)
        .then(() => {
            console.log("Unit deleted successfully!");
        })
        .catch(error => {
            console.error("Error deleting Unit:", error);
        });
     }

    connectedCallback() {
    this.isModalOpen = true; // Open modal immediately
    this.step = 1;
}

    closeModal() {
        this.isModalOpen = false;
        this.dispatchEvent(new CloseActionScreenEvent()); // Close Quick Action modal
    }

    userSelectedSize(event)
    {
        this.userSelectedUnitSize = event.target.value;
    }

    // Fetch Units from Apex when modal opens
    @wire(getUnits)
    wiredUnits({ data, error }) {
        if (data) {
            this.unitOptions = data.map(unit => ({ label: unit.Name, value: unit.Id }));
        } else if (error) {
            console.error("Error fetching units", error);
        }
    }

    // Handle Opportunity creation and move to Step 2
    handleNext(event) {
        this.opportunityId = event.detail.id; // Capture created Opportunity ID
        this.step = 2;
    }

    // Handle Unit selection
    handleUnitChange(event) {
        this.selectedUnit = event.detail.value;
    }

    handleSplit(){
        this.step = 3;
    }

    get isStepThree()
    {
     return this.step === 3;
    }

    // Go back to Opportunity form
    handleBack() {
        this.step = 1;
    }

    handleBackFromStepTwo()
    {
        this.step = 1;
    }

    handleNextFromStepTwo()
    {
        this.step = 3;
    }
    handleBackFromStepThree()
    {
        this.step = 2;
    }

    handleNextFromStepThree()
    {
        //updateOpportunity();
       // handleUnitDelete();
       // createSplitUnits();
    }

    createSplitUnits()
    {
        fields =
        {
            Name : this.unitName+"_temp",
            Size_sq_ft__c : this.selectedUnitSizeVal - this.userSelectedUnitSize,
            Unit_Number__c : this.selectedUnitNumber
        };

        const recordInput ={
            apiName: 'Product2',
            fields
        };

        createRecord(recordInput)
            .then(record => {
                this.showToast('Success', `Record created with ID: ${record.id}`, 'success');
            })
            .catch(error => {
                this.showToast('Error', 'Error creating record', 'error');
                console.error('Error creating record:', error);
            });
    }

    // Save the Opportunity with selected Unit
    updateOpportunity() {
        if (!this.selectedUnit) {
            this.showToast("Error", "Please select a Unit", "error");
            return;
        }

        // Update Opportunity record with selected Unit
        const fields = {};
        fields[UNIT_FIELD.fieldApiName] = this.selectedUnit;
        fields["Id"] = this.opportunityId; // Update existing Opportunity

        const recordInput = {fields};

        updateRecord(recordInput)
            .then(() => {
                this.showToast("Success", "Opportunity created with Unit!", "success");
                this.closeModal();
            })
            .catch(error => {
                console.log("Opportunity Id: "+this.opportunityId);
                console.error("Error updating opportunity:", error);
                this.showToast("Error", "Something went wrong", "error");
            });

          // updatingRelatedUnitAsLeased();
    }

    updatingRelatedUnitAsLeased()
    {
    
        const fields = {};
        fields['Lease_Status__c'] = 'Leased';
        fields['Id'] = this.selectedUnit;
        const recordInput = {fields};

        updateRecord(recordInput)
        .then(() => {
                console.log('Unit updated successfully....');
            })
            .catch(error => {
                console.error('Unit updation failed');
            });
    }

    // Show Toast Message
    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }
}