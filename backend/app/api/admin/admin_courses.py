"""
Admin courses management endpoints.
Requires admin role.
"""

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from typing import List, Optional
from uuid import UUID
import base64
from app.core.db import get_db
from app.core.auth import require_admin
from app.models.courses import CourseCreate, CourseUpdate, CourseResponse

router = APIRouter()

# Maximum file size: 2MB
MAX_IMAGE_SIZE = 2 * 1024 * 1024  # 2MB in bytes


async def validate_image(file: UploadFile) -> str:
    """
    Validate and convert image to base64 data URL.

    Args:
        file: Uploaded image file

    Returns:
        str: Base64 data URL

    Raises:
        HTTPException: If file is invalid
    """
    # Check file size
    contents = await file.read()
    if len(contents) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"Image size must be less than 2MB. Current size: {len(contents) / 1024 / 1024:.2f}MB"
        )

    # Check content type
    allowed_types = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(allowed_types)}"
        )

    # Convert to base64 data URL
    base64_image = base64.b64encode(contents).decode('utf-8')
    data_url = f"data:{file.content_type};base64,{base64_image}"

    return data_url


@router.get("/courses", response_model=List[CourseResponse])
async def list_all_courses(
    status: Optional[str] = None,
    admin: dict = Depends(require_admin)
):
    """
    List all courses (including inactive) - Admin only.

    Query Parameters:
        - status: Filter by status ('active', 'inactive', 'archived')

    Returns:
        List[CourseResponse]: All courses
    """
    db = get_db()

    query = db.table("courses").select("*")

    if status:
        query = query.eq("status", status)

    result = query.order("created_at", desc=True).execute()

    courses = []
    for course in result.data:
        courses.append(CourseResponse(
            id=course["id"],
            title=course["title"],
            slug=course["slug"],
            description=course.get("description"),
            type=course["type"],
            price_cents=course["price_cents"],
            capacity=course.get("capacity"),
            currency=course.get("currency", "SGD"),
            status=course["status"],
            tags=course.get("tags", []),
            is_featured=course.get("is_featured", False),
            hero_title=course.get("hero_title"),
            hero_description=course.get("hero_description"),
            thumbnail_url=course.get("thumbnail_url"),
            created_at=course["created_at"],
            updated_at=course["updated_at"],
            is_free=course["price_cents"] == 0
        ))

    return courses


@router.post("/courses", response_model=CourseResponse, status_code=201)
async def create_course(
    course: CourseCreate,
    admin: dict = Depends(require_admin)
):
    """
    Create a new course - Admin only.

    Args:
        course: Course data

    Returns:
        CourseResponse: Created course
    """
    db = get_db()

    # Check if slug already exists
    existing = db.table("courses").select("id").eq("slug", course.slug).execute()
    if existing.data:
        raise HTTPException(status_code=409, detail="Course with this slug already exists")

    # Create course
    course_data = {
        "title": course.title,
        "slug": course.slug,
        "description": course.description,
        "type": course.type,
        "price_cents": course.price_cents,
        "capacity": course.capacity,
        "currency": course.currency,
        "status": course.status,
        "tags": course.tags,
        "is_featured": course.is_featured,
        "hero_title": course.hero_title,
        "hero_description": course.hero_description,
        "thumbnail_url": course.thumbnail_url
    }

    result = db.table("courses").insert(course_data).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create course")

    created_course = result.data[0]

    return CourseResponse(
        id=created_course["id"],
        title=created_course["title"],
        slug=created_course["slug"],
        description=created_course.get("description"),
        type=created_course["type"],
        price_cents=created_course["price_cents"],
        capacity=created_course.get("capacity"),
        currency=created_course.get("currency", "SGD"),
        status=created_course["status"],
        tags=created_course.get("tags", []),
        is_featured=created_course.get("is_featured", False),
        hero_title=created_course.get("hero_title"),
        hero_description=created_course.get("hero_description"),
        thumbnail_url=created_course.get("thumbnail_url"),
        created_at=created_course["created_at"],
        updated_at=created_course["updated_at"],
        is_free=created_course["price_cents"] == 0
    )


@router.post("/courses/with-image", response_model=CourseResponse, status_code=201)
async def create_course_with_image(
    title: str = Form(...),
    slug: str = Form(...),
    description: Optional[str] = Form(None),
    type: str = Form(...),
    price_cents: int = Form(...),
    capacity: Optional[int] = Form(None),
    currency: str = Form("SGD"),
    status: str = Form("active"),
    tags: str = Form("[]"),  # JSON string array
    is_featured: bool = Form(False),
    hero_title: Optional[str] = Form(None),
    hero_description: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    admin: dict = Depends(require_admin)
):
    """
    Create a new course with image upload - Admin only.

    Args:
        Form fields for course data
        image: Optional image file (max 2MB, JPEG/PNG/WebP)

    Returns:
        CourseResponse: Created course
    """
    import json

    db = get_db()

    # Check if slug already exists
    existing = db.table("courses").select("id").eq("slug", slug).execute()
    if existing.data:
        raise HTTPException(status_code=409, detail="Course with this slug already exists")

    # Process image if provided
    thumbnail_url = None
    if image:
        thumbnail_url = await validate_image(image)

    # Parse tags from JSON string
    try:
        tags_list = json.loads(tags)
    except:
        tags_list = []

    # Create course
    course_data = {
        "title": title,
        "slug": slug,
        "description": description,
        "type": type,
        "price_cents": price_cents,
        "capacity": capacity,
        "currency": currency,
        "status": status,
        "tags": tags_list,
        "is_featured": is_featured,
        "hero_title": hero_title,
        "hero_description": hero_description,
        "thumbnail_url": thumbnail_url
    }

    result = db.table("courses").insert(course_data).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create course")

    created_course = result.data[0]

    return CourseResponse(
        id=created_course["id"],
        title=created_course["title"],
        slug=created_course["slug"],
        description=created_course.get("description"),
        type=created_course["type"],
        price_cents=created_course["price_cents"],
        capacity=created_course.get("capacity"),
        currency=created_course.get("currency", "SGD"),
        status=created_course["status"],
        tags=created_course.get("tags", []),
        is_featured=created_course.get("is_featured", False),
        hero_title=created_course.get("hero_title"),
        hero_description=created_course.get("hero_description"),
        thumbnail_url=created_course.get("thumbnail_url"),
        created_at=created_course["created_at"],
        updated_at=created_course["updated_at"],
        is_free=created_course["price_cents"] == 0
    )


@router.patch("/courses/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: UUID,
    course_update: CourseUpdate,
    admin: dict = Depends(require_admin)
):
    """
    Update a course - Admin only.

    Args:
        course_id: Course UUID
        course_update: Updated course data

    Returns:
        CourseResponse: Updated course
    """
    db = get_db()

    # Check course exists
    existing = db.table("courses").select("*").eq("id", str(course_id)).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Course not found")

    # Build update data (only include provided fields)
    update_data = {}
    if course_update.title is not None:
        update_data["title"] = course_update.title
    if course_update.description is not None:
        update_data["description"] = course_update.description
    if course_update.type is not None:
        update_data["type"] = course_update.type
    if course_update.price_cents is not None:
        update_data["price_cents"] = course_update.price_cents
    if course_update.capacity is not None:
        update_data["capacity"] = course_update.capacity
    if course_update.status is not None:
        update_data["status"] = course_update.status
    if course_update.tags is not None:
        update_data["tags"] = course_update.tags
    if course_update.is_featured is not None:
        update_data["is_featured"] = course_update.is_featured
    if course_update.hero_title is not None:
        update_data["hero_title"] = course_update.hero_title
    if course_update.hero_description is not None:
        update_data["hero_description"] = course_update.hero_description
    if course_update.thumbnail_url is not None:
        update_data["thumbnail_url"] = course_update.thumbnail_url

    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    # Update course
    result = db.table("courses").update(update_data).eq("id", str(course_id)).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to update course")

    updated_course = result.data[0]

    return CourseResponse(
        id=updated_course["id"],
        title=updated_course["title"],
        slug=updated_course["slug"],
        description=updated_course.get("description"),
        type=updated_course["type"],
        price_cents=updated_course["price_cents"],
        capacity=updated_course.get("capacity"),
        currency=updated_course.get("currency", "SGD"),
        status=updated_course["status"],
        tags=updated_course.get("tags", []),
        is_featured=updated_course.get("is_featured", False),
        hero_title=updated_course.get("hero_title"),
        hero_description=updated_course.get("hero_description"),
        thumbnail_url=updated_course.get("thumbnail_url"),
        created_at=updated_course["created_at"],
        updated_at=updated_course["updated_at"],
        is_free=updated_course["price_cents"] == 0
    )


@router.delete("/courses/{course_id}", status_code=204)
async def delete_course(
    course_id: UUID,
    admin: dict = Depends(require_admin)
):
    """
    Delete a course - Admin only.
    Note: This will fail if there are enrollments for this course.

    Args:
        course_id: Course UUID
    """
    db = get_db()

    # Check course exists
    existing = db.table("courses").select("id").eq("id", str(course_id)).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Course not found")

    # Check for enrollments
    enrollments = db.table("enrollments").select("id").eq("course_id", str(course_id)).execute()
    if enrollments.data:
        raise HTTPException(
            status_code=409,
            detail=f"Cannot delete course with {len(enrollments.data)} enrollments. Archive it instead."
        )

    # Delete course
    db.table("courses").delete().eq("id", str(course_id)).execute()

    return None
