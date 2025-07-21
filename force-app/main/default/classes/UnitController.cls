public with sharing class UnitController {
    @AuraEnabled(cacheable=true)
    public static List<Product2> getUnits() {
        return [SELECT Id, Name,Lease_Status__c FROM Product2 where Lease_Status__c = 'Available' Order by Name];
    }
}