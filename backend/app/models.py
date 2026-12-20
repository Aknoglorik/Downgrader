from datetime import date
from decimal import Decimal

from sqlalchemy import (
    JSON,
    Date,
    ForeignKey,
    Numeric,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class User(Base):
    __tablename__ = "user"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(128), nullable=False)
    balance: Mapped[Decimal] = mapped_column(
        Numeric(12, 2), nullable=False, default=Decimal("0.00")
    )
    steam_account_url: Mapped[str] = mapped_column(String(512), nullable=False)
    registration_date: Mapped[date] = mapped_column(
        Date, nullable=False, default=date.today
    )
    avatar_url: Mapped[str] = mapped_column(
        String(512), nullable=False, default=""
    )

    instances: Mapped[list["ItemInstance"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class ItemTemplate(Base):
    __tablename__ = "item_template"
    __table_args__ = (
        UniqueConstraint("skin_name", "item_type", name="uq_template_name_type"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    skin_name: Mapped[str] = mapped_column(String(256), nullable=False)
    item_type: Mapped[str] = mapped_column(String(128), nullable=False)
    rarity: Mapped[str] = mapped_column(String(128), nullable=False)
    image_id: Mapped[str] = mapped_column(String(64), nullable=False)

    instances: Mapped[list["ItemInstance"]] = relationship(
        back_populates="template",
        lazy="selectin",
    )


class ItemInstance(Base):
    __tablename__ = "item_instance"

    id: Mapped[int] = mapped_column(primary_key=True)
    template_id: Mapped[int] = mapped_column(
        ForeignKey("item_template.id", ondelete="CASCADE"), nullable=False
    )
    user_id: Mapped[int] = mapped_column(
        ForeignKey("user.id", ondelete="CASCADE"), nullable=False
    )
    metadata_json: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)

    template: Mapped["ItemTemplate"] = relationship(
        back_populates="instances",
        lazy="selectin",
    )
    user: Mapped["User"] = relationship(
        back_populates="instances",
        lazy="selectin",
    )