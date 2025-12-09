from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from ..models.material import Material
from ..schemas.material import MaterialCreate, MaterialUpdate
from .langchain_service import langchain_service


class MaterialService:
    """Service for managing educational materials"""

    async def generate_material(self, db: Session, user_id: UUID, material_data: MaterialCreate) -> Material:
        """Generate new educational material"""

        # Parse keywords
        keywords_list = []
        if material_data.keywords:
            keywords_list = [k.strip() for k in material_data.keywords.split(",")]

        # Generate content using LangChain
        generated = await langchain_service.generate_educational_material(
            topic=material_data.topic,
            difficulty_level=material_data.difficulty_level,
            content_length=material_data.content_length,
            presentation_style=material_data.presentation_style,
            language=material_data.language,
            keywords=keywords_list,
        )

        # Create material record
        material = Material(
            user_id=user_id,
            title=generated["title"],
            topic=material_data.topic,
            content=generated["content"],
            difficulty_level=material_data.difficulty_level,
            content_length=material_data.content_length,
            presentation_style=material_data.presentation_style,
            language=material_data.language,
            keywords=material_data.keywords,
        )

        db.add(material)
        db.commit()
        db.refresh(material)

        return material

    def get_material(self, db: Session, material_id: UUID, user_id: UUID) -> Optional[Material]:
        """Get a specific material"""
        return db.query(Material).filter(Material.id == material_id, Material.user_id == user_id).first()

    def get_materials(self, db: Session, user_id: UUID, skip: int = 0, limit: int = 100) -> List[Material]:
        """Get all materials for a user"""
        return (
            db.query(Material)
            .filter(Material.user_id == user_id)
            .order_by(Material.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def update_material(
        self, db: Session, material_id: UUID, user_id: UUID, material_update: MaterialUpdate
    ) -> Optional[Material]:
        """Update a material"""
        material = self.get_material(db, material_id, user_id)
        if not material:
            return None

        update_data = material_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(material, field, value)

        db.commit()
        db.refresh(material)
        return material

    def delete_material(self, db: Session, material_id: UUID, user_id: UUID) -> bool:
        """Delete a material"""
        material = self.get_material(db, material_id, user_id)
        if not material:
            return False

        db.delete(material)
        db.commit()
        return True


material_service = MaterialService()
