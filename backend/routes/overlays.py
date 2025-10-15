from flask import Blueprint, request, jsonify
from bson.objectid import ObjectId
from datetime import datetime

overlay_bp = Blueprint('overlays', __name__)

@overlay_bp.route('/', methods=['GET'])
def get_overlays():
    """Get all overlays"""
    try:
        print("📥 GET /api/overlays - Fetching all overlays")
        db = overlay_bp.db  # Use blueprint's db reference
        overlays = list(db.overlays.find().sort('createdAt', -1))
        
        # Convert ObjectId to string
        for overlay in overlays:
            overlay['_id'] = str(overlay['_id'])
            
        print(f"✅ Found {len(overlays)} overlays")
        return jsonify({
            "success": True, 
            "data": overlays,
            "count": len(overlays)
        })
    except Exception as e:
        print(f"❌ Error fetching overlays: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@overlay_bp.route('/', methods=['POST'])
def create_overlay():
    """Create new overlay"""
    try:
        data = request.get_json()
        print("📝 POST /api/overlays - Creating overlay:", data)
        db = overlay_bp.db
        
        # Validate required fields
        if not data.get('name') or not data.get('content'):
            return jsonify({
                "success": False, 
                "error": "Name and content are required"
            }), 400
        
        # Create overlay data
        overlay_data = {
            'name': data['name'],
            'content': data['content'],
            'position': data.get('position', 'top-left'),
            'size': data.get('size', 'medium'),
            'backgroundColor': data.get('backgroundColor', '#3498db'),
            'textColor': data.get('textColor', '#ffffff'),
            'createdAt': datetime.utcnow(),
            'updatedAt': datetime.utcnow()
        }
        
        result = db.overlays.insert_one(overlay_data)
        overlay_data['_id'] = str(result.inserted_id)
        
        print(f"✅ Overlay created: {overlay_data['_id']}")
        return jsonify({
            "success": True, 
            "data": overlay_data,
            "message": "Overlay created successfully"
        }), 201
        
    except Exception as e:
        print(f"❌ Error creating overlay: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@overlay_bp.route('/<overlay_id>', methods=['PUT'])
def update_overlay(overlay_id):
    """Update overlay"""
    try:
        data = request.get_json()
        print(f"✏️ PUT /api/overlays/{overlay_id} - Updating overlay")
        db = overlay_bp.db
        
        data['updatedAt'] = datetime.utcnow()
        
        result = db.overlays.update_one(
            {'_id': ObjectId(overlay_id)},
            {'$set': data}
        )
        
        if result.matched_count:
            print(f"✅ Overlay updated: {overlay_id}")
            return jsonify({
                "success": True, 
                "message": "Overlay updated successfully"
            })
        print(f"❌ Overlay not found: {overlay_id}")
        return jsonify({"success": False, "error": "Overlay not found"}), 404
        
    except Exception as e:
        print(f"❌ Error updating overlay: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500

@overlay_bp.route('/<overlay_id>', methods=['DELETE'])
def delete_overlay(overlay_id):
    """Delete overlay"""
    try:
        print(f"🗑️ DELETE /api/overlays/{overlay_id} - Deleting overlay")
        db = overlay_bp.db
        result = db.overlays.delete_one({'_id': ObjectId(overlay_id)})
        
        if result.deleted_count:
            print(f"✅ Overlay deleted: {overlay_id}")
            return jsonify({
                "success": True, 
                "message": "Overlay deleted successfully"
            })
        print(f"❌ Overlay not found: {overlay_id}")
        return jsonify({"success": False, "error": "Overlay not found"}), 404
        
    except Exception as e:
        print(f"❌ Error deleting overlay: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500