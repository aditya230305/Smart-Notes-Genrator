from typing import Literal

from pydantic import BaseModel, Field


class NotePreferences(BaseModel):
    style: Literal["concise", "detailed", "exam-oriented"] = "detailed"
    difficulty: Literal["beginner", "intermediate", "advanced"] = "intermediate"
    language: Literal["English", "Hindi"] = "English"
    include_mcqs: bool = True
    include_exam_questions: bool = True


class GenerateNotesRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=1_000_000)
    preferences: NotePreferences = Field(default_factory=NotePreferences)


class Concept(BaseModel):
    title: str
    explanation: str


class Topic(BaseModel):
    title: str
    explanation: str
    key_points: list[str] = Field(default_factory=list)


class Definition(BaseModel):
    term: str
    definition: str


class PracticeQuestion(BaseModel):
    question: str
    answer: str


class MultipleChoiceQuestion(BaseModel):
    question: str
    options: list[str] = Field(min_length=2, max_length=6)
    answer: str
    explanation: str = ""


class GeneratedNotes(BaseModel):
    lecture_title: str
    overview: str
    important_concepts: list[Concept] = Field(default_factory=list)
    topics: list[Topic] = Field(default_factory=list)
    definitions: list[Definition] = Field(default_factory=list)
    terminologies: list[Definition] = Field(default_factory=list)
    examples: list[str] = Field(default_factory=list)
    formulas: list[str] = Field(default_factory=list)
    important_points: list[str] = Field(default_factory=list)
    summary: str
    potential_exam_questions: list[PracticeQuestion] = Field(default_factory=list)
    mcqs: list[MultipleChoiceQuestion] = Field(default_factory=list)
    short_answer_questions: list[PracticeQuestion] = Field(default_factory=list)
    long_answer_questions: list[PracticeQuestion] = Field(default_factory=list)
