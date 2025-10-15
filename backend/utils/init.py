# Serialization utilities for MongoDB
from bson import ObjectId
from datetime import datetime

def serialize_doc(doc):
    if not doc:
        return doc
    
    # Convert ObjectId to string
    if '_id' in doc:
        doc['id'] = str(doc['_id'])
        del doc['_id']
    
    # Handle BSON date objects
    if 'created_at' in doc:
        if hasattr(doc['created_at'], 'isoformat'):
            doc['created_at'] = doc['created_at'].isoformat()
        elif isinstance(doc['created_at'], dict) and '$date' in doc['created_at']:
            doc['created_at'] = doc['created_at']['$date']
    
    if 'updated_at' in doc:
        if hasattr(doc['updated_at'], 'isoformat'):
            doc['updated_at'] = doc['updated_at'].isoformat()
        elif isinstance(doc['updated_at'], dict) and '$date' in doc['updated_at']:
            doc['updated_at'] = doc['updated_at']['$date']
    
    return doc