public with sharing class FetchRelatedUnit {
    @AuraEnabled(cacheable=true)
    public static List<Opportunity> getUnits(Id recordId) {
        return [Select Unit__r.Name From  Opportunity where Id =: recordId];
    }
}
