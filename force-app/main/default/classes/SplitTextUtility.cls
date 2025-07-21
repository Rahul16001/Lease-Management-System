public with sharing class SplitTextUtility {
    
    @InvocableMethod(label='Split Text' description='Splits a semicolon-separated text into a collection')
    public static List<List<String>> splitText(List<String> inputText) {
        List<List<String>> result = new List<List<String>>();

        if (inputText.isEmpty() || inputText[0] == null) {
            result.add(new List<String>()); // Return an empty list if input is null or empty
            return result;
        }

        // Split the first (and only) item in inputText using ";"
        List<String> splitValues = inputText[0].split(';');
        result.add(splitValues);
        
        return result;
    }
}