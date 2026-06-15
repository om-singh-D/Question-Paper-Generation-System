from sqlalchemy import Column, Integer, String, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    course_code = Column(String, unique=True, index=True)
    course_name = Column(String)
    semester = Column(Integer)

    units = relationship("Unit", back_populates="course")
    outcomes = relationship("CourseOutcome", back_populates="course")

class Unit(Base):
    __tablename__ = "units"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    unit_number = Column(Integer)
    title = Column(String)

    course = relationship("Course", back_populates="units")
    topics = relationship("Topic", back_populates="unit")

class Topic(Base):
    __tablename__ = "topics"
    id = Column(Integer, primary_key=True, index=True)
    unit_id = Column(Integer, ForeignKey("units.id"))
    topic_name = Column(String)

    unit = relationship("Unit", back_populates="topics")

class CourseOutcome(Base):
    __tablename__ = "course_outcomes"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    co_code = Column(String) # e.g., "CO1"
    description = Column(Text)

    course = relationship("Course", back_populates="outcomes")

class QuestionBank(Base):
    __tablename__ = "question_bank"
    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text)
    unit_id = Column(Integer, ForeignKey("units.id"))
    co_id = Column(Integer, ForeignKey("course_outcomes.id"))
    bloom_level = Column(String) # Remember, Understand, Apply, etc.
    difficulty = Column(String)  # Easy, Medium, Hard
    marks = Column(Integer)
    source = Column(String)      # e.g., "Past Paper 2023", "Generated"
    embedding_id = Column(String, nullable=True) # Maps to Qdrant vector