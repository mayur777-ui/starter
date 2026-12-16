from pydantic import BaseModel, ConfigDict, Field


class Note(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=160)
    text: str = Field(min_length=1, max_length=50000)
    ai: bool = False


class SavedNote(BaseModel):
    id: int
    title: str
    summary: str
    mode: str
    created: str
