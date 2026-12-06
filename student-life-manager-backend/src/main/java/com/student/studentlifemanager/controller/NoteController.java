package com.student.studentlifemanager.controller;

import com.student.studentlifemanager.entity.Note;
import com.student.studentlifemanager.repository.NoteRepository;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notes")
public class NoteController {

    private final NoteRepository noteRepository;

    public NoteController(NoteRepository noteRepository) {
        this.noteRepository = noteRepository;
    }

    // Add note
    @PostMapping
    public Note addNote(@RequestBody Note note) {
        return noteRepository.save(note);
    }

    // Get all notes
    @GetMapping
    public List<Note> getAllNotes() {
        return noteRepository.findAll();
    }

    // Get user's notes
    @GetMapping("/user/{userId}")
    public List<Note> getUserNotes(@PathVariable int userId) {
        return noteRepository.findByUserId(userId);
    }

    // Search notes by title
    @GetMapping("/user/{userId}/search")
    public List<Note> searchNotes(
            @PathVariable int userId,
            @RequestParam String keyword) {

        return noteRepository
                .findByUserIdAndTitleContainingIgnoreCase(
                        userId, keyword);
    }

    // Search notes by subject
    @GetMapping("/user/{userId}/subject")
    public List<Note> searchBySubject(
            @PathVariable int userId,
            @RequestParam String subject) {

        return noteRepository
                .findByUserIdAndSubjectContainingIgnoreCase(
                        userId, subject);
    }

    // Update note
    @PutMapping("/{id}")
    public Note updateNote(
            @PathVariable int id,
            @RequestBody Note updatedNote) {

        Note note = noteRepository.findById(id).orElse(null);

        if (note == null) {
            return null;
        }

        note.setTitle(updatedNote.getTitle());
        note.setContent(updatedNote.getContent());
        note.setSubject(updatedNote.getSubject());

        return noteRepository.save(note);
    }

    // Delete note
    @DeleteMapping("/{id}")
    public String deleteNote(@PathVariable int id) {

        if (!noteRepository.existsById(id)) {
            return "Note not found";
        }

        noteRepository.deleteById(id);

        return "Note deleted successfully";
    }
}