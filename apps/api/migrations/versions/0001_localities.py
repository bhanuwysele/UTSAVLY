"""Create the Hyderabad locality catalog from the existing Explore directory."""

import sqlalchemy as sa
from alembic import op

revision = "0001_localities"
down_revision = None


def upgrade() -> None:
    table = op.create_table(
        "localities",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("name", sa.String, nullable=False, unique=True),
    )
    names = [
        "Uppal",
        "Banjara Hills",
        "Jubilee Hills",
        "Madhapur",
        "Gachibowli",
        "Secunderabad",
        "Kompally",
        "LB Nagar",
        "Kondapur",
        "Shamshabad",
        "Kukatpally",
        "Film Nagar",
    ]
    op.bulk_insert(table, [{"name": f"{name}, Hyderabad"} for name in names])


def downgrade() -> None:
    op.drop_table("localities")
