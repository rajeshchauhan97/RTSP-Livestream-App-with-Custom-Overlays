from bson import ObjectId
from datetime import datetime

def serialize_overlay(doc):
    if not doc:
        return None
    
    serialized = {
        'id': str(doc['_id']),
        'name': doc['name'],
        'type': doc['type'],
        'content': doc['content'],
        'position': doc['position'],
        'size': doc['size']
    }
    
    # Handle created_at
    if 'created_at' in doc:
        if isinstance(doc['created_at'], datetime):
            serialized['created_at'] = doc['created_at'].isoformat()
        elif isinstance(doc['created_at'], dict) and '$date' in doc['created_at']:
            serialized['created_at'] = doc['created_at']['$date']
        else:
            serialized['created_at'] = str(doc['created_at'])
    
    # Handle updated_at
    if 'updated_at' in doc:
        if isinstance(doc['updated_at'], datetime):
            serialized['updated_at'] = doc['updated_at'].isoformat()
        elif isinstance(doc['updated_at'], dict) and '$date' in doc['updated_at']:
            serialized['updated_at'] = doc['updated_at']['$date']
        else:
            serialized['updated_at'] = str(doc['updated_at'])
    
    return serialized

def serialize_overlay_list(docs):
    return [serialize_overlay(doc) for doc in docs if doc]