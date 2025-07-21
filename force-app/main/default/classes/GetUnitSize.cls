public with sharing class GetUnitSize {
    @AuraEnabled(cacheable=true)
    public static Product2 getUnitSize(Id unitId) {
        return [SELECT 	Id, Name,Size_sq_ft__c,Unit_Number__c FROM Product2 WHERE Id =: unitId];
    }
}