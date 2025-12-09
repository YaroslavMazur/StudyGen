from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from ..core.database import get_db
from ..models.user import User
from ..schemas.material import MaterialCreate, MaterialResponse, MaterialUpdate, MaterialListResponse
from ..services.material_service import material_service
from .deps import get_current_user

router = APIRouter(prefix="/api/materials", tags=["materials"])


@router.post("/generate", response_model=MaterialResponse, status_code=status.HTTP_201_CREATED)
async def generate_material(
    material_data: MaterialCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Generate new educational material"""
    try:
        material = await material_service.generate_material(db, current_user.id, material_data)
        return material
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate material: {str(e)}",
        )


@router.get("/list", response_model=List[MaterialListResponse])
def get_materials(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all materials for current user"""
    materials = material_service.get_materials(db, current_user.id, skip, limit)
    return materials


@router.get("/{material_id}", response_model=MaterialResponse)
def get_material(
    material_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a specific material"""
    material = material_service.get_material(db, material_id, current_user.id)
    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Material not found",
        )
    return material


@router.put("/{material_id}", response_model=MaterialResponse)
def update_material(
    material_id: UUID,
    material_update: MaterialUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Update a material"""
    material = material_service.update_material(db, material_id, current_user.id, material_update)
    if not material:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Material not found",
        )
    return material


@router.delete("/{material_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_material(
    material_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete a material"""
    success = material_service.delete_material(db, material_id, current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Material not found",
        )
    return None
