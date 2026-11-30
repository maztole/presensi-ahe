"use client";

import React from "react";
import { AddTutorModal } from "./AddTutorModal";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data?: any) => void;
}

export function AddUserModal({ isOpen, onClose, onSave }: AddUserModalProps) {
  return <AddTutorModal isOpen={isOpen} onClose={onClose} onSave={onSave} />;
}
