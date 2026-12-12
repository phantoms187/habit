class CreateRecordings < ActiveRecord::Migration[8.1]
  def change
    create_table :recordings do |t|
      t.references :user, null: false, foreign_key: true
      t.date :recorded_on, null: false
      t.string :name, null: false
      t.string :mime_type, null: false, default: "audio/webm"
      # Audio bytes when the client uploads a file. An empty value is still a saved reference.
      t.binary :audio, null: false, default: ""
      t.timestamps
    end
    add_index :recordings, [ :user_id, :recorded_on ]
  end
end
