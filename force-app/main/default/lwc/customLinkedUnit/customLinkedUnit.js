import { LightningElement,api, wire } from 'lwc';
import getUnits from '@salesforce/apex/FetchRelatedUnit.getUnits';

export default class CustomLinkedUnit extends LightningElement {

    @api recordId
    oppId;

    LinkedUnitName;

    @wire(getUnits,{recordId : '$recordId'})
    wiredAccount({data,error})
    {
        if(data)
        {
            this.LinkedUnitName = data[0].Unit__r.Name;
        }
        else
        {
            console.log('Some error has occurred: ',error);
        }
    }


}